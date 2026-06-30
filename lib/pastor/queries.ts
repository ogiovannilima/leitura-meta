import type { PlanoLeitura, ProgressMap } from "@/data/types";
import type { GrupoComResumo, MembroComProgresso, SedeComResumo } from "@/lib/database.types";
import {
  countCompletedChapters,
  getCompletionPercent,
  getCurrentWeekNumber,
} from "@/lib/plan-utils";
import { getPlanoDoGrupo } from "@/lib/planos-service";
import { createClient } from "@/lib/supabase/server";

function buildMembroMetrics(
  plano: PlanoLeitura | null,
  progress: ProgressMap,
  updatedAt: string | null,
): Pick<
  MembroComProgresso,
  "percentual" | "capitulos_completos" | "capitulos_total" | "semana_atual" | "updated_at"
> {
  if (!plano) {
    return {
      percentual: 0,
      capitulos_completos: 0,
      capitulos_total: 0,
      semana_atual: null,
      updated_at: updatedAt,
    };
  }

  const { completed, total } = countCompletedChapters(plano, progress);

  return {
    percentual: getCompletionPercent(plano, progress),
    capitulos_completos: completed,
    capitulos_total: total,
    semana_atual: getCurrentWeekNumber(plano, progress),
    updated_at: updatedAt,
  };
}

export async function getSedesComResumo(): Promise<SedeComResumo[]> {
  const supabase = await createClient();

  const { data: sedes } = await supabase.from("sedes").select("*").order("nome");
  if (!sedes) return [];

  const results: SedeComResumo[] = [];

  for (const sede of sedes) {
    const { data: grupos } = await supabase
      .from("grupos")
      .select("id")
      .eq("sede_id", sede.id);

    const grupoIds = grupos?.map((g) => g.id) ?? [];

    let membroCount = 0;
    if (grupoIds.length > 0) {
      const { count } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("role", "membro")
        .eq("ativo", true)
        .in("grupo_id", grupoIds);
      membroCount = count ?? 0;
    }

    results.push({
      ...sede,
      grupo_count: grupoIds.length,
      membro_count: membroCount,
    });
  }

  return results;
}

export async function getGruposDaSede(sedeSlug: string, mes: string): Promise<GrupoComResumo[]> {
  const supabase = await createClient();

  const { data: sede } = await supabase
    .from("sedes")
    .select("id, nome")
    .eq("slug", sedeSlug)
    .single();

  if (!sede) return [];

  const { data: grupos } = await supabase
    .from("grupos")
    .select("*")
    .eq("sede_id", sede.id)
    .order("nome");

  if (!grupos) return [];

  const results: GrupoComResumo[] = [];

  for (const grupo of grupos) {
    const plano = await getPlanoDoGrupo(grupo.id, mes);

    const { data: membros } = await supabase
      .from("profiles")
      .select("id")
      .eq("grupo_id", grupo.id)
      .eq("role", "membro");

    let percentualMedio = 0;

    if (membros && membros.length > 0 && plano) {
      const { data: progressos } = await supabase
        .from("progresso_leitura")
        .select("progress")
        .eq("plano_id", plano.id)
        .in(
          "user_id",
          membros.map((m) => m.id),
        );

      if (progressos && progressos.length > 0) {
        const total = progressos.reduce(
          (sum, p) => sum + getCompletionPercent(plano, p.progress as ProgressMap),
          0,
        );
        percentualMedio = Math.round(total / progressos.length);
      }
    }

    results.push({
      ...grupo,
      membro_count: membros?.length ?? 0,
      percentual_medio: percentualMedio,
      plano_titulo: plano?.titulo ?? null,
    });
  }

  return results;
}

export async function getMembrosDoGrupo(
  sedeSlug: string,
  grupoSlug: string,
  mes: string,
): Promise<{
  sede: { nome: string; slug: string } | null;
  grupo: { id: string; nome: string; slug: string } | null;
  plano: PlanoLeitura | null;
  membros: MembroComProgresso[];
}> {
  const supabase = await createClient();

  const { data: sede } = await supabase
    .from("sedes")
    .select("id, nome, slug")
    .eq("slug", sedeSlug)
    .single();

  if (!sede) {
    return { sede: null, grupo: null, plano: null, membros: [] };
  }

  const { data: grupo } = await supabase
    .from("grupos")
    .select("id, nome, slug")
    .eq("sede_id", sede.id)
    .eq("slug", grupoSlug)
    .single();

  if (!grupo) {
    return { sede: { nome: sede.nome, slug: sede.slug }, grupo: null, plano: null, membros: [] };
  }

  const plano = await getPlanoDoGrupo(grupo.id, mes);

  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .eq("grupo_id", grupo.id)
    .eq("role", "membro")
    .order("nome");

  if (!profiles) {
    return {
      sede: { nome: sede.nome, slug: sede.slug },
      grupo,
      plano,
      membros: [],
    };
  }

  const progressMap = new Map<string, { progress: ProgressMap; updated_at: string }>();

  if (plano) {
    const { data: progressos } = await supabase
      .from("progresso_leitura")
      .select("user_id, progress, updated_at")
      .eq("plano_id", plano.id)
      .in(
        "user_id",
        profiles.map((p) => p.id),
      );

    progressos?.forEach((p) => {
      progressMap.set(p.user_id, {
        progress: p.progress as ProgressMap,
        updated_at: p.updated_at,
      });
    });
  }

  const membros: MembroComProgresso[] = profiles.map((profile) => {
    const prog = progressMap.get(profile.id);
    const metrics = buildMembroMetrics(
      plano,
      prog?.progress ?? {},
      prog?.updated_at ?? null,
    );

    return {
      ...profile,
      ...metrics,
    };
  });

  return {
    sede: { nome: sede.nome, slug: sede.slug },
    grupo,
    plano,
    membros,
  };
}

export async function getDetalheMembro(
  userId: string,
  mes: string,
): Promise<{
  profile: MembroComProgresso | null;
  plano: PlanoLeitura | null;
  progress: ProgressMap;
}> {
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .eq("role", "membro")
    .single();

  if (!profile || !profile.grupo_id) {
    return { profile: null, plano: null, progress: {} };
  }

  const plano = await getPlanoDoGrupo(profile.grupo_id, mes);

  let progress: ProgressMap = {};
  let updatedAt: string | null = null;

  if (plano) {
    const { data: prog } = await supabase
      .from("progresso_leitura")
      .select("progress, updated_at")
      .eq("user_id", userId)
      .eq("plano_id", plano.id)
      .maybeSingle();

    progress = (prog?.progress as ProgressMap) ?? {};
    updatedAt = prog?.updated_at ?? null;
  }

  const metrics = buildMembroMetrics(plano, progress, updatedAt);

  return {
    profile: { ...profile, ...metrics },
    plano,
    progress,
  };
}

export async function getSedeBySlug(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("sedes").select("*").eq("slug", slug).single();
  return data;
}
