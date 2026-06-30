import type { SemanaPlano } from "@/data/types";

export type UserRole = "membro" | "pastor";

export type Sede = {
  id: string;
  nome: string;
  slug: string;
  created_at: string;
};

export type Grupo = {
  id: string;
  sede_id: string;
  nome: string;
  slug: string;
  created_at: string;
};

export type Profile = {
  id: string;
  username: string;
  nome: string;
  role: UserRole;
  grupo_id: string | null;
  sede_id: string | null;
  ativo: boolean;
  created_at: string;
};

export type PlanoLeituraRow = {
  id: string;
  mes: string;
  grupo_id: string;
  titulo: string;
  semanas: SemanaPlano[];
  created_at: string;
};

export type ProgressoLeituraRow = {
  id: string;
  user_id: string;
  plano_id: string;
  progress: Record<string, boolean>;
  updated_at: string;
};

export type GrupoComSede = Grupo & {
  sedes: Pick<Sede, "nome" | "slug">;
};

export type SedeComResumo = Sede & {
  grupo_count: number;
  membro_count: number;
};

export type GrupoComResumo = Grupo & {
  membro_count: number;
  percentual_medio: number;
  plano_titulo: string | null;
};

export type MembroComProgresso = Profile & {
  percentual: number;
  capitulos_completos: number;
  capitulos_total: number;
  semana_atual: number | null;
  updated_at: string | null;
};
