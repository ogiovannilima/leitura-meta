import type { PlanoLeitura } from "@/data/types";
import { createClient } from "@/lib/supabase/server";

function getMesAtual(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function rowToPlano(row: {
  id: string;
  titulo: string;
  semanas: PlanoLeitura["semanas"];
}): PlanoLeitura {
  return {
    id: row.id,
    titulo: row.titulo,
    semanas: row.semanas,
  };
}

export async function getPlanoDoMembro(userId: string): Promise<PlanoLeitura | null> {
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("grupo_id")
    .eq("id", userId)
    .single();

  if (!profile?.grupo_id) {
    return null;
  }

  const mes = getMesAtual();

  const { data: plano } = await supabase
    .from("planos_leitura")
    .select("id, titulo, semanas")
    .eq("grupo_id", profile.grupo_id)
    .eq("mes", mes)
    .maybeSingle();

  if (plano) {
    return rowToPlano(plano);
  }

  const { data: planoRecente } = await supabase
    .from("planos_leitura")
    .select("id, titulo, semanas")
    .eq("grupo_id", profile.grupo_id)
    .order("mes", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (planoRecente) {
    return rowToPlano(planoRecente);
  }

  return null;
}

export async function getPlanoDoGrupo(
  grupoId: string,
  mes: string,
): Promise<PlanoLeitura | null> {
  const supabase = await createClient();

  const { data: plano } = await supabase
    .from("planos_leitura")
    .select("id, titulo, semanas")
    .eq("grupo_id", grupoId)
    .eq("mes", mes)
    .maybeSingle();

  if (!plano) return null;
  return rowToPlano(plano);
}

export function getMesAtualLabel(): string {
  return getMesAtual();
}

export function formatMesLabel(mes: string): string {
  const [year, month] = mes.split("-").map(Number);
  if (!year || !month) return mes;
  const label = new Date(year, month - 1, 1).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export async function getMesesComPlanos(): Promise<string[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("planos_leitura")
    .select("mes")
    .order("mes", { ascending: false });

  const unique = [...new Set((data ?? []).map((row) => row.mes as string))];
  if (unique.length === 0) return [getMesAtualLabel()];
  return unique;
}

export async function getMesPadraoPastor(preferred?: string): Promise<string> {
  const meses = await getMesesComPlanos();
  if (preferred && meses.includes(preferred)) return preferred;
  const atual = getMesAtualLabel();
  if (meses.includes(atual)) return atual;
  return meses[0];
}

export async function getMesesComPlanosOptions(): Promise<{ value: string; label: string }[]> {
  const meses = await getMesesComPlanos();
  return meses.map((mes) => ({ value: mes, label: formatMesLabel(mes) }));
}

export async function getPlanoById(planoId: string): Promise<PlanoLeitura | null> {
  const supabase = await createClient();

  const { data: plano } = await supabase
    .from("planos_leitura")
    .select("id, titulo, semanas")
    .eq("id", planoId)
    .maybeSingle();

  if (!plano) return null;
  return rowToPlano(plano);
}
