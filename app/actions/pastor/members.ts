"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePastor } from "@/lib/pastor/require-pastor";

export type PastorMemberActionResult = {
  error?: string;
  success?: string;
};

export async function pastorUpdateMembroAssignmentAction(
  _prev: PastorMemberActionResult,
  formData: FormData,
): Promise<PastorMemberActionResult> {
  const pastor = await requirePastor();
  if (!pastor) return { error: "Não autorizado." };

  const userId = formData.get("user_id") as string;
  const sedeId = formData.get("sede_id") as string;
  const grupoId = formData.get("grupo_id") as string;
  const mes = (formData.get("mes") as string) || undefined;

  if (!userId || !sedeId || !grupoId) {
    return { error: "Selecione sede e grupo." };
  }

  const { error } = await pastor.supabase.rpc("pastor_gerenciar_membro", {
    p_user_id: userId,
    p_sede_id: sedeId,
    p_grupo_id: grupoId,
    p_ativo: null,
  });

  if (error) {
    return { error: "Não foi possível atualizar sede e grupo." };
  }

  const { data: sede } = await pastor.supabase
    .from("sedes")
    .select("slug")
    .eq("id", sedeId)
    .single();

  const { data: grupo } = await pastor.supabase
    .from("grupos")
    .select("slug")
    .eq("id", grupoId)
    .single();

  revalidatePath("/pastor", "layout");

  if (sede?.slug && grupo?.slug) {
    const query = mes ? `?mes=${mes}` : "";
    redirect(`/pastor/sede/${sede.slug}/grupo/${grupo.slug}/membro/${userId}${query}`);
  }

  return { success: "Sede e grupo atualizados." };
}

export async function pastorSetMembroAtivoAction(
  _prev: PastorMemberActionResult,
  formData: FormData,
): Promise<PastorMemberActionResult> {
  const pastor = await requirePastor();
  if (!pastor) return { error: "Não autorizado." };

  const userId = formData.get("user_id") as string;
  const ativo = formData.get("ativo") === "true";

  if (!userId) {
    return { error: "Usuário inválido." };
  }

  const { error } = await pastor.supabase.rpc("pastor_gerenciar_membro", {
    p_user_id: userId,
    p_sede_id: null,
    p_grupo_id: null,
    p_ativo: ativo,
  });

  if (error) {
    return { error: ativo ? "Não foi possível reativar." : "Não foi possível inativar." };
  }

  revalidatePath("/pastor", "layout");

  return {
    success: ativo ? "Membro reativado." : "Membro inativado.",
  };
}
