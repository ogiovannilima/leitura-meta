import type { ProgressMap } from "@/data/types";
import {
  getLegacyProgressStorageKey,
  getProgressStorageKey,
  migrateStorageItem,
} from "@/lib/storage-keys";
import { getVerseCount } from "./verse-counts";

export function verseKey(abbrev: string, chapter: number, verse: number): string {
  return `${abbrev}-${chapter}-${verse}`;
}

export function getStorageKey(planoId: string, userId?: string): string {
  return getProgressStorageKey(planoId, userId);
}

function readStoredProgress(planoId: string, userId?: string): string | null {
  const key = getProgressStorageKey(planoId, userId);
  const legacyKey = getLegacyProgressStorageKey(planoId, userId);
  return migrateStorageItem(legacyKey, key);
}

export function getProgress(planoId: string, userId?: string): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = readStoredProgress(planoId, userId) ?? "{}";
    return JSON.parse(raw) as ProgressMap;
  } catch {
    return {};
  }
}

export function saveProgress(
  planoId: string,
  progress: ProgressMap,
  userId?: string,
): void {
  localStorage.setItem(getStorageKey(planoId, userId), JSON.stringify(progress));
}

export function toggleVerse(
  planoId: string,
  abbrev: string,
  chapter: number,
  verse: number,
  userId?: string,
): ProgressMap {
  const progress = getProgress(planoId, userId);
  const key = verseKey(abbrev, chapter, verse);
  progress[key] = !progress[key];
  saveProgress(planoId, progress, userId);
  return { ...progress };
}

export function toggleChapter(
  planoId: string,
  abbrev: string,
  chapter: number,
  verseCount?: number,
  userId?: string,
): ProgressMap {
  const count = verseCount ?? getVerseCount(abbrev, chapter);
  const progress = getProgress(planoId, userId);
  const allChecked =
    count > 0 &&
    Array.from({ length: count }, (_, i) => progress[verseKey(abbrev, chapter, i + 1)]).every(
      Boolean,
    );

  for (let v = 1; v <= count; v++) {
    progress[verseKey(abbrev, chapter, v)] = !allChecked;
  }

  saveProgress(planoId, progress, userId);
  return { ...progress };
}

export function getChapterStatus(
  progress: ProgressMap,
  abbrev: string,
  chapter: number,
): "none" | "partial" | "complete" {
  const count = getVerseCount(abbrev, chapter);
  if (count === 0) return "none";

  let read = 0;
  for (let v = 1; v <= count; v++) {
    if (progress[verseKey(abbrev, chapter, v)]) read++;
  }

  if (read === 0) return "none";
  if (read === count) return "complete";
  return "partial";
}

export function isChapterComplete(
  progress: ProgressMap,
  abbrev: string,
  chapter: number,
): boolean {
  return getChapterStatus(progress, abbrev, chapter) === "complete";
}
