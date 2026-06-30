"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requirePastor } from "@/lib/pastor/require-pastor";
import { slugifyName, withSlugSuffix } from "@/lib/slug";

export type StructureActionResult = {
  error?: string;
  success?: string;
};

async function resolveUniqueSedeSlug(
  supabase: SupabaseClient,
  nome: string,
  excludeId?: string,
): Promise<string | null> {
  const base = slugifyName(nome);
  if (!base) return null;

  for (let i = 0; i < 20; i++) {
    const candidate = withSlugSuffix(base, i);
    let query = supabase.from("sedes").select("id").eq("slug", candidate);
    if (excludeId) query = query.neq("id", excludeId);
    const { data } = await query.maybeSingle();
    if (!data) return candidate;
  }

  return null;
}

async function resolveUniqueGrupoSlug(
  supabase: SupabaseClient,
  sedeId: string,
  nome: string,
  excludeId?: string,
): Promise<string | null> {
  const base = slugifyName(nome);
  if (!base) return null;

  for (let i = 0; i < 20; i++) {
    const candidate = withSlugSuffix(base, i);
    let query = supabase
      .from("grupos")
      .select("id")
      .eq("sede_id", sedeId)
      .eq("slug", candidate);
    if (excludeId) query = query.neq("id", excludeId);
    const { data } = await query.maybeSingle();
    if (!data) return candidate;
  }

  return null;
}

function mapRpcError(message: string): string {
  if (message.includes("membros cadastrados")) return message;
  if (message.includes("duplicate key") || message.includes("unique")) {
    return "Já existe um registro com esse identificador.";
  }
  if (message.includes("Acesso negado")) return "Não autorizado.";
  return "Não foi possível concluir a operação.";
}

export async function pastorCreateSedeAction(
  _prev: StructureActionResult,
  formData: FormData,
): Promise<StructureActionResult> {
  const pastor = await requirePastor();
  if (!pastor) return { error: "Não autorizado." };

  const nome = (formData.get("nome") as string)?.trim();
  if (!nome) return { error: "Informe o nome da sede." };

  const slug = await resolveUniqueSedeSlug(pastor.supabase, nome);
  if (!slug) return { error: "Não foi possível gerar um identificador para a sede." };

  const { data, error } = await pastor.supabase.rpc("pastor_create_sede", {
    p_nome: nome,
    p_slug: slug,
  });

  if (error) return { error: mapRpcError(error.message) };

  const { data: sede } = await pastor.supabase
    .from("sedes")
    .select("slug")
    .eq("id", data as string)
    .single();

  revalidatePath("/pastor", "layout");

  if (sede?.slug) {
    redirect(`/pastor/sede/${sede.slug}`);
  }

  return { success: "Sede criada." };
}

export async function pastorUpdateSedeAction(
  _prev: StructureActionResult,
  formData: FormData,
): Promise<StructureActionResult> {
  const pastor = await requirePastor();
  if (!pastor) return { error: "Não autorizado." };

  const id = formData.get("id") as string;
  const nome = (formData.get("nome") as string)?.trim();

  if (!id || !nome) return { error: "Dados inválidos." };

  const { error } = await pastor.supabase.rpc("pastor_update_sede", {
    p_id: id,
    p_nome: nome,
  });

  if (error) return { error: mapRpcError(error.message) };

  revalidatePath("/pastor", "layout");
  return { success: "Sede atualizada." };
}

export async function pastorDeleteSedeAction(
  _prev: StructureActionResult,
  formData: FormData,
): Promise<StructureActionResult> {
  const pastor = await requirePastor();
  if (!pastor) return { error: "Não autorizado." };

  const id = formData.get("id") as string;
  if (!id) return { error: "Sede inválida." };

  const { error } = await pastor.supabase.rpc("pastor_delete_sede", { p_id: id });

  if (error) return { error: mapRpcError(error.message) };

  revalidatePath("/pastor", "layout");
  redirect("/pastor");
}

export async function pastorCreateGrupoAction(
  _prev: StructureActionResult,
  formData: FormData,
): Promise<StructureActionResult> {
  const pastor = await requirePastor();
  if (!pastor) return { error: "Não autorizado." };

  const sedeId = formData.get("sede_id") as string;
  const nome = (formData.get("nome") as string)?.trim();

  if (!sedeId || !nome) return { error: "Informe o nome do grupo." };

  const slug = await resolveUniqueGrupoSlug(pastor.supabase, sedeId, nome);
  if (!slug) return { error: "Não foi possível gerar um identificador para o grupo." };

  const { data, error } = await pastor.supabase.rpc("pastor_create_grupo", {
    p_sede_id: sedeId,
    p_nome: nome,
    p_slug: slug,
  });

  if (error) return { error: mapRpcError(error.message) };

  const { data: grupo } = await pastor.supabase
    .from("grupos")
    .select("slug")
    .eq("id", data as string)
    .single();

  const { data: sede } = await pastor.supabase
    .from("sedes")
    .select("slug")
    .eq("id", sedeId)
    .single();

  revalidatePath("/pastor", "layout");

  if (sede?.slug && grupo?.slug) {
    redirect(`/pastor/sede/${sede.slug}/grupo/${grupo.slug}`);
  }

  return { success: "Grupo criado." };
}

export async function pastorUpdateGrupoAction(
  _prev: StructureActionResult,
  formData: FormData,
): Promise<StructureActionResult> {
  const pastor = await requirePastor();
  if (!pastor) return { error: "Não autorizado." };

  const id = formData.get("id") as string;
  const nome = (formData.get("nome") as string)?.trim();

  if (!id || !nome) return { error: "Dados inválidos." };

  const { error } = await pastor.supabase.rpc("pastor_update_grupo", {
    p_id: id,
    p_nome: nome,
  });

  if (error) return { error: mapRpcError(error.message) };

  revalidatePath("/pastor", "layout");
  return { success: "Grupo atualizado." };
}

export async function pastorDeleteGrupoAction(
  _prev: StructureActionResult,
  formData: FormData,
): Promise<StructureActionResult> {
  const pastor = await requirePastor();
  if (!pastor) return { error: "Não autorizado." };

  const id = formData.get("id") as string;
  const sedeSlug = formData.get("sede_slug") as string;

  if (!id) return { error: "Grupo inválido." };

  const { error } = await pastor.supabase.rpc("pastor_delete_grupo", { p_id: id });

  if (error) return { error: mapRpcError(error.message) };

  revalidatePath("/pastor", "layout");

  if (sedeSlug) {
    redirect(`/pastor/sede/${sedeSlug}`);
  }

  return { success: "Grupo excluído." };
}
