import type { BibleChapter } from "@/data/types";

const VERSION = "nvi";

export async function getChapter(
  abbrev: string,
  chapter: number,
): Promise<BibleChapter> {
  const res = await fetch(`/api/bible/${VERSION}/${abbrev}/${chapter}`);

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? "Não foi possível carregar o capítulo.");
  }

  return res.json();
}
