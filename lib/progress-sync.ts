import type { ProgressMap } from "@/data/types";
import { getProgress, saveProgress } from "@/lib/progress";
import {
  getLegacyProgressUpdatedStorageKey,
  getProgressUpdatedStorageKey,
  migrateStorageItem,
} from "@/lib/storage-keys";

export function mergeProgress(
  local: ProgressMap,
  remote: ProgressMap,
  preferLocal: boolean,
): ProgressMap {
  if (preferLocal) {
    return { ...remote, ...local };
  }
  return { ...local, ...remote };
}

export function hasProgressData(progress: ProgressMap): boolean {
  return Object.values(progress).some(Boolean);
}

export function syncLocalFromRemote(
  planoId: string,
  progress: ProgressMap,
  userId: string,
): void {
  saveProgress(planoId, progress, userId);
}

export function getLocalProgressIfAny(planoId: string, userId: string): ProgressMap {
  return getProgress(planoId, userId);
}

/** Copia progresso salvo com id legado (ex.: leitura-2026-07) para o id do grupo (ex.: leitura-2026-07-batel). */
export function migrateLegacyLocalProgress(planoId: string): void {
  if (typeof window === "undefined") return;

  const current = getProgress(planoId);
  if (hasProgressData(current)) return;

  const mesPrefix = planoId.match(/^(\d{4}-\d{2})-/);
  if (!mesPrefix) return;

  const legacyId = mesPrefix[1];
  const legacyProgress = getProgress(legacyId);
  if (!hasProgressData(legacyProgress)) return;

  saveProgress(planoId, legacyProgress);

  migrateStorageItem(
    getLegacyProgressUpdatedStorageKey(legacyId),
    getProgressUpdatedStorageKey(planoId),
  );
}

export async function persistProgress(
  planoId: string,
  progress: ProgressMap,
): Promise<boolean> {
  const { upsertProgress } = await import("@/app/actions/progress");
  const result = await upsertProgress(planoId, progress);
  if (result.error) {
    console.error("[progress] Falha ao salvar no Supabase:", result.error);
    return false;
  }
  return true;
}
