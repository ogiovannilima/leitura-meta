import type { ProgressMap } from "@/data/types";
import { getVerseCount } from "./verse-counts";

export function verseKey(abbrev: string, chapter: number, verse: number): string {
  return `${abbrev}-${chapter}-${verse}`;
}

export function getStorageKey(planoId: string): string {
  return `leitura-${planoId}`;
}

export function getProgress(planoId: string): ProgressMap {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(getStorageKey(planoId)) ?? "{}");
  } catch {
    return {};
  }
}

export function saveProgress(planoId: string, progress: ProgressMap): void {
  localStorage.setItem(getStorageKey(planoId), JSON.stringify(progress));
}

export function toggleVerse(
  planoId: string,
  abbrev: string,
  chapter: number,
  verse: number,
): ProgressMap {
  const progress = getProgress(planoId);
  const key = verseKey(abbrev, chapter, verse);
  progress[key] = !progress[key];
  saveProgress(planoId, progress);
  return { ...progress };
}

export function toggleChapter(
  planoId: string,
  abbrev: string,
  chapter: number,
  verseCount?: number,
): ProgressMap {
  const count = verseCount ?? getVerseCount(abbrev, chapter);
  const progress = getProgress(planoId);
  const allChecked =
    count > 0 &&
    Array.from({ length: count }, (_, i) => progress[verseKey(abbrev, chapter, i + 1)]).every(
      Boolean,
    );

  for (let v = 1; v <= count; v++) {
    progress[verseKey(abbrev, chapter, v)] = !allChecked;
  }

  saveProgress(planoId, progress);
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
