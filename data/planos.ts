import type { PlanoLeitura } from "./types";

export const planos: Record<string, PlanoLeitura> = {
  "2026-07": {
    id: "2026-07",
    titulo: "Leitura de Julho",
    semanas: [
      {
        numero: 1,
        titulo: "1 Timóteo e Filemom",
        livros: [
          { abbrev: "1tm", nome: "1 Timóteo", capitulos: [1, 2, 3, 4, 5, 6] },
          { abbrev: "fm", nome: "Filemom", capitulos: [1] },
        ],
      },
      {
        numero: 2,
        titulo: "2 Timóteo e Tito",
        livros: [
          { abbrev: "2tm", nome: "2 Timóteo", capitulos: [1, 2, 3, 4] },
          { abbrev: "tt", nome: "Tito", capitulos: [1, 2, 3] },
        ],
      },
      {
        numero: 3,
        titulo: "Romanos",
        livros: [
          { abbrev: "rm", nome: "Romanos", capitulos: [1, 2, 3, 4, 5, 6, 7, 8] },
        ],
      },
      {
        numero: 4,
        titulo: "Romanos",
        livros: [
          {
            abbrev: "rm",
            nome: "Romanos",
            capitulos: [9, 10, 11, 12, 13, 14, 15, 16],
          },
        ],
      },
    ],
  },
};

export function getPlanoAtual(): PlanoLeitura {
  const now = new Date();
  const mesAtual = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  if (planos[mesAtual]) {
    return planos[mesAtual];
  }

  const ids = Object.keys(planos).sort();
  return planos[ids[ids.length - 1]];
}
