export const STORAGE_PREFIX = "@meta-leitura/";

export function metaLeituraKey(field: string): string {
  return `${STORAGE_PREFIX}${field}`;
}

function progressFieldId(planoId: string, userId?: string): string {
  return userId ? `${userId}-${planoId}` : planoId;
}

export function getProgressStorageKey(planoId: string, userId?: string): string {
  return metaLeituraKey(`progress-${progressFieldId(planoId, userId)}`);
}

export function getProgressUpdatedStorageKey(planoId: string, userId?: string): string {
  return metaLeituraKey(`progress-updated-${progressFieldId(planoId, userId)}`);
}

/** Chaves antigas (pré @meta-leitura/) — só para migração. */
export function getLegacyProgressStorageKey(planoId: string, userId?: string): string {
  if (userId) return `leitura-${userId}-${planoId}`;
  return `leitura-${planoId}`;
}

export function getLegacyProgressUpdatedStorageKey(
  planoId: string,
  userId?: string,
): string {
  return `${getLegacyProgressStorageKey(planoId, userId)}-updated`;
}

export function migrateStorageItem(
  legacyKey: string,
  newKey: string,
): string | null {
  if (typeof window === "undefined") return null;

  const existing = localStorage.getItem(newKey);
  if (existing !== null) return existing;

  const legacy = localStorage.getItem(legacyKey);
  if (legacy === null) return null;

  localStorage.setItem(newKey, legacy);
  localStorage.removeItem(legacyKey);
  return legacy;
}
