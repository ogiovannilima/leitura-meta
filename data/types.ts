export type LivroPlano = {
  abbrev: string;
  nome: string;
  capitulos: number[];
};

export type SemanaPlano = {
  numero: number;
  titulo?: string;
  livros: LivroPlano[];
};

export type PlanoLeitura = {
  id: string;
  titulo: string;
  semanas: SemanaPlano[];
};

export type CapituloRef = {
  abbrev: string;
  nome: string;
  capitulo: number;
};

export type ProgressMap = Record<string, boolean>;

export type BibleVerse = {
  number: number;
  text: string;
};

export type BibleChapter = {
  book: {
    abbrev: { pt: string; en: string };
    name: string;
    author: string;
    group: string;
    version: string;
  };
  chapter: {
    number: number;
    verses: number;
  };
  verses: BibleVerse[];
};
