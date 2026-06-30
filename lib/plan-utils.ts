import type { CapituloRef, PlanoLeitura, ProgressMap, SemanaPlano } from "@/data/types";
import { getChapterStatus, verseKey } from "./progress";
import { getVerseCount } from "./verse-counts";

export type PartialChapter = CapituloRef & { readVerses: number; totalVerses: number };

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

export function getWeekCompletionPercent(
  semana: SemanaPlano,
  progress: ProgressMap,
): number {
  let totalVerses = 0;
  let readVerses = 0;

  for (const livro of semana.livros) {
    for (const capitulo of livro.capitulos) {
      const count = getVerseCount(livro.abbrev, capitulo);
      totalVerses += count;
      for (let v = 1; v <= count; v++) {
        if (progress[verseKey(livro.abbrev, capitulo, v)]) readVerses++;
      }
    }
  }

  if (totalVerses === 0) return 0;
  return Math.round((readVerses / totalVerses) * 100);
}

export function getCurrentWeekNumber(plano: PlanoLeitura, progress: ProgressMap): number | null {
  let lastActive: number | null = null;

  for (const semana of plano.semanas) {
    if (getWeekCompletionPercent(semana, progress) > 0) {
      lastActive = semana.numero;
    }
  }

  return lastActive;
}

export function getPartialChapters(plano: PlanoLeitura, progress: ProgressMap): PartialChapter[] {
  const result: PartialChapter[] = [];

  for (const semana of plano.semanas) {
    for (const livro of semana.livros) {
      for (const capitulo of livro.capitulos) {
        const status = getChapterStatus(progress, livro.abbrev, capitulo);
        if (status !== "partial") continue;

        const totalVerses = getVerseCount(livro.abbrev, capitulo);
        let readVerses = 0;
        for (let v = 1; v <= totalVerses; v++) {
          if (progress[verseKey(livro.abbrev, capitulo, v)]) readVerses++;
        }

        result.push({
          abbrev: livro.abbrev,
          nome: livro.nome,
          capitulo,
          readVerses,
          totalVerses,
        });
      }
    }
  }

  return result;
}

export function formatLastActivity(updatedAt: string | null): string {
  if (!updatedAt) return "Sem atividade";

  const date = new Date(updatedAt);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Hoje";
  if (diffDays === 1) return "Ontem";
  if (diffDays < 7) return `${diffDays} dias atrás`;

  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

export function getStatusColor(percent: number): "green" | "yellow" | "red" {
  if (percent >= 80) return "green";
  if (percent >= 40) return "yellow";
  return "red";
}
