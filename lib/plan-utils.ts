import type { CapituloRef, PlanoLeitura, ProgressMap } from "@/data/types";
import { getChapterStatus, verseKey } from "./progress";
import { getVerseCount } from "./verse-counts";

export function flattenCapitulos(plano: PlanoLeitura): CapituloRef[] {
  const capitulos: CapituloRef[] = [];

  for (const semana of plano.semanas) {
    for (const livro of semana.livros) {
      for (const capitulo of livro.capitulos) {
        capitulos.push({
          abbrev: livro.abbrev,
          nome: livro.nome,
          capitulo,
        });
      }
    }
  }

  return capitulos;
}

export function getCompletionPercent(
  plano: PlanoLeitura,
  progress: ProgressMap,
): number {
  const capitulos = flattenCapitulos(plano);
  let totalVerses = 0;
  let readVerses = 0;

  for (const { abbrev, capitulo } of capitulos) {
    const count = getVerseCount(abbrev, capitulo);
    totalVerses += count;

    for (let v = 1; v <= count; v++) {
      if (progress[verseKey(abbrev, capitulo, v)]) readVerses++;
    }
  }

  if (totalVerses === 0) return 0;
  return Math.round((readVerses / totalVerses) * 100);
}

export function countCompletedChapters(
  plano: PlanoLeitura,
  progress: ProgressMap,
): { completed: number; total: number } {
  const capitulos = flattenCapitulos(plano);
  const completed = capitulos.filter(
    ({ abbrev, capitulo }) => getChapterStatus(progress, abbrev, capitulo) === "complete",
  ).length;

  return { completed, total: capitulos.length };
}
