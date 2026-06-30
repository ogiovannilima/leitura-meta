-- Leitura Mensal — schema inicial

-- Sedes
CREATE TABLE sedes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Grupos (sempre vinculados a uma sede)
CREATE TABLE grupos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sede_id UUID NOT NULL REFERENCES sedes(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  slug TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (sede_id, slug)
);

-- Perfis de usuário
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('membro', 'pastor')),
  grupo_id UUID REFERENCES grupos(id) ON DELETE SET NULL,
  sede_id UUID REFERENCES sedes(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT membro_requires_grupo CHECK (
    role = 'pastor' OR (grupo_id IS NOT NULL AND sede_id IS NOT NULL)
  )
);

-- Planos de leitura por grupo/mês
CREATE TABLE planos_leitura (
  id TEXT PRIMARY KEY,
  mes TEXT NOT NULL,
  grupo_id UUID NOT NULL REFERENCES grupos(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  semanas JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (mes, grupo_id)
);

-- Progresso de leitura por usuário/plano
CREATE TABLE progresso_leitura (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  plano_id TEXT NOT NULL REFERENCES planos_leitura(id) ON DELETE CASCADE,
  progress JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, plano_id)
);

CREATE INDEX idx_grupos_sede ON grupos(sede_id);
CREATE INDEX idx_profiles_grupo ON profiles(grupo_id);
CREATE INDEX idx_profiles_sede ON profiles(sede_id);
CREATE INDEX idx_planos_grupo_mes ON planos_leitura(grupo_id, mes);
CREATE INDEX idx_progresso_user ON progresso_leitura(user_id);

-- Helper: verifica se usuário é pastor
CREATE OR REPLACE FUNCTION is_pastor()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'pastor'
  );
$$;

-- Helper: grupo_id do membro logado
CREATE OR REPLACE FUNCTION my_grupo_id()
RETURNS UUID
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT grupo_id FROM profiles WHERE id = auth.uid();
$$;

-- RLS
ALTER TABLE sedes ENABLE ROW LEVEL SECURITY;
ALTER TABLE grupos ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE planos_leitura ENABLE ROW LEVEL SECURITY;
ALTER TABLE progresso_leitura ENABLE ROW LEVEL SECURITY;

-- Sedes: leitura pública (cadastro)
CREATE POLICY "sedes_select_public" ON sedes FOR SELECT USING (true);

-- Grupos: leitura pública (cadastro)
CREATE POLICY "grupos_select_public" ON grupos FOR SELECT USING (true);

-- Profiles
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT
  USING (auth.uid() = id OR is_pastor());

CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id AND role = 'membro');

CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Planos: membro vê plano do seu grupo; pastor vê todos
CREATE POLICY "planos_select_membro" ON planos_leitura FOR SELECT
  USING (grupo_id = my_grupo_id() OR is_pastor());

-- Progresso: membro gerencia o próprio; pastor lê todos
CREATE POLICY "progresso_select" ON progresso_leitura FOR SELECT
  USING (user_id = auth.uid() OR is_pastor());

CREATE POLICY "progresso_insert" ON progresso_leitura FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "progresso_update" ON progresso_leitura FOR UPDATE
  USING (user_id = auth.uid());

-- Seed: sedes
INSERT INTO sedes (nome, slug) VALUES
  ('Curitiba', 'curitiba'),
  ('Balneário Camboriú', 'balneario-camboriu');

-- Seed: grupos (Curitiba)
INSERT INTO grupos (sede_id, nome, slug)
SELECT s.id, g.nome, g.slug
FROM sedes s
CROSS JOIN (VALUES
  ('Batel', 'batel'),
  ('Juvevé', 'juveve')
) AS g(nome, slug)
WHERE s.slug = 'curitiba';

-- Seed: planos julho 2026 (mes_path from data/planos.ts)
INSERT INTO planos_leitura (id, mes, grupo_id, titulo, semanas)
SELECT
  '2026-07-' || g.slug,
  '2026-07',
  g.id,
  'Leitura de Julho',
  '[
    {"numero":1,"titulo":"1 Timóteo e Filemom","livros":[{"abbrev":"1tm","nome":"1 Timóteo","capitulos":[1,2,3,4,5,6]},{"abbrev":"fm","nome":"Filemom","capitulos":[1]}]},
    {"numero":2,"titulo":"2 Timóteo e Tito","livros":[{"abbrev":"2tm","nome":"2 Timóteo","capitulos":[1,2,3,4]},{"abbrev":"tt","nome":"Tito","capitulos":[1,2,3]}]},
    {"numero":3,"titulo":"Romanos","livros":[{"abbrev":"rm","nome":"Romanos","capitulos":[1,2,3,4,5,6,7,8]}]},
    {"numero":4,"titulo":"Romanos","livros":[{"abbrev":"rm","nome":"Romanos","capitulos":[9,10,11,12,13,14,15,16]}]}
  ]'::jsonb
FROM grupos g
JOIN sedes s ON g.sede_id = s.id
WHERE s.slug = 'curitiba';

-- Pastor: criar manualmente no Supabase Auth (Dashboard > Authentication > Users)
-- Email: pastor@meta.local | role: pastor em profiles (sem grupo_id/sede_id)
-- Ver README para instruções completas
