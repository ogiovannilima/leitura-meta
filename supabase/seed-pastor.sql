-- Pastor: setup completo
-- Username no .env: joaoheuldes | Senha: (PASTOR_PASSWORD no .env.local)
-- Email no Supabase Auth: joaoheuldes@meta.local

-- PASSO 1 — Criar usuário no Auth (Dashboard)
-- Authentication → Users → Add user
--   Email:    joaoheuldes@meta.local
--   Password: (mesma de PASTOR_PASSWORD no .env.local)
--   Auto Confirm User: ON

-- PASSO 2 — Criar perfil pastor (rode este SQL após o passo 1)
INSERT INTO profiles (id, username, nome, role, grupo_id, sede_id)
SELECT
  u.id,
  'joaoheuldes',
  'Pastor',
  'pastor',
  NULL,
  NULL
FROM auth.users u
WHERE u.email = 'joaoheuldes@meta.local'
ON CONFLICT (id) DO UPDATE SET
  username = EXCLUDED.username,
  nome = EXCLUDED.nome,
  role = 'pastor',
  grupo_id = NULL,
  sede_id = NULL;

-- Conferir:
-- SELECT p.* FROM profiles p WHERE p.role = 'pastor';
