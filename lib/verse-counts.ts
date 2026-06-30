const COUNTS: Record<string, number[]> = {
  "1tm": [18, 15, 16, 16, 25, 21],
  fm: [25],
  "2tm": [18, 26, 17, 22],
  tt: [16, 15, 15],
  rm: [32, 29, 31, 25, 21, 23, 25, 39, 33, 21, 36, 21, 14, 23, 33, 27],
};

export function getVerseCount(abbrev: string, chapter: number): number {
  const book = COUNTS[abbrev];
  if (!book) return 0;
  return book[chapter - 1] ?? 0;
}
