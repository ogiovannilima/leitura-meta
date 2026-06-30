"use server";

import type { ProgressMap } from "@/data/types";
import { createClient } from "@/lib/supabase/server";

export async function fetchProgress(
  planoId: string,
): Promise<{ progress: ProgressMap; updatedAt: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { progress: {}, updatedAt: null };
  }

  const { data } = await supabase
    .from("progresso_leitura")
    .select("progress, updated_at")
    .eq("user_id", user.id)
    .eq("plano_id", planoId)
    .maybeSingle();

  return {
    progress: (data?.progress as ProgressMap) ?? {},
    updatedAt: data?.updated_at ?? null,
  };
}

export async function upsertProgress(
  planoId: string,
  progress: ProgressMap,
): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Não autenticado" };
  }

  const { error } = await supabase.from("progresso_leitura").upsert(
    {
      user_id: user.id,
      plano_id: planoId,
      progress,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,plano_id" },
  );

  if (error) {
    return { error: error.message };
  }

  return {};
}
