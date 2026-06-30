# Leitura Mensal

App de leitura bíblica mensal com acompanhamento de progresso por membro, sede e grupo. O texto é carregado via [ABibliaDigital](https://www.abibliadigital.com.br/) (NVI).

## Funcionalidades

- **Membros**: auto-cadastro, leitura com checkboxes por versículo, progresso sincronizado no Supabase
- **Pastor**: painel com navegação sede → grupo → membros e relatório mensal
- **Planos por grupo**: cada grupo pode ter uma leitura diferente no mesmo mês

## Desenvolvimento

```bash
npm install
cp .env.example .env.local
# Configure as variáveis do Supabase (ver seção abaixo)
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

---

## Cadastro e login de usuários

O app usa **Supabase Auth** para autenticação e a tabela **`profiles`** para saber se a pessoa é membro ou pastor, qual sede e grupo pertence.

### Membros — cadastro automático pelo app

Membros **não são criados manualmente** no Supabase. O fluxo é:

1. Acessar [`/cadastro`](http://localhost:3000/cadastro)
2. Preencher: **nome**, **usuário**, **senha**, **sede** e **grupo**
3. O grupo só aparece depois de escolher a sede (grupos filtrados pela sede)
4. O app cria automaticamente:
   - usuário no Supabase Auth com email `{usuario}@meta.local`
   - linha em `profiles` com `role = membro`, `grupo_id` e `sede_id`

**Login do membro** em [`/login`](http://localhost:3000/login):

| Campo | Exemplo |
|-------|---------|
| Usuário | `maria.silva` (sem `@`) |
| Senha | senha definida no cadastro |

Internamente vira `maria.silva@meta.local`. Após login → `/leitura`.

**Regras do username (estilo Instagram):** 1–30 caracteres; letras e números; ponto (`.`) e underscore (`_`) são **opcionais**; sem `@` ou email. Se usar ponto, não no início/fim e sem `..` seguidos.

Ao digitar o usuário, o app **verifica na hora** se já existe (onChange + ao sair do campo). Rode também [`supabase/migrations/002_username_check.sql`](supabase/migrations/002_username_check.sql) no Supabase.

---

### Pastor — cadastro manual no Supabase (uma vez)

Pastores **não usam** `/cadastro`. O username do pastor vem de **`PASTOR_EMAIL`** no `.env.local` (é o username, não um email).

Siga [`supabase/seed-pastor.sql`](supabase/seed-pastor.sql):

#### Passo 1 — Auth

**Authentication → Users → Add user**

| Campo | Valor |
|-------|--------|
| Email | `{PASTOR_EMAIL}@meta.local` (ex.: `joaoheuldes@meta.local`) |
| Password | mesma de `PASTOR_PASSWORD` no `.env.local` |
| Auto Confirm User | **ligado** |

#### Passo 2 — SQL (profiles)

```sql
INSERT INTO profiles (id, username, nome, role, grupo_id, sede_id)
SELECT u.id, 'joaoheuldes', 'Pastor', 'pastor', NULL, NULL
FROM auth.users u
WHERE u.email = 'joaoheuldes@meta.local'
ON CONFLICT (id) DO UPDATE SET role = 'pastor', username = EXCLUDED.username;
```

**Login do pastor** em `/login` — **só username**, igual aos membros:

| Campo | Exemplo |
|-------|---------|
| Usuário | `joaoheuldes` (valor de `PASTOR_EMAIL` no env) |
| Senha | `PASTOR_PASSWORD` |

Após login → `/pastor`.

---

### Resumo comparativo

| | Membro | Pastor |
|---|--------|--------|
| **Como cadastrar** | `/cadastro` no app | Supabase (Auth + SQL em `seed-pastor.sql`) |
| **`profiles` manual?** | Não | Sim (uma vez) |
| **Email no Auth** | `{usuario}@meta.local` | `{PASTOR_EMAIL}@meta.local` |
| **Login** | username | username (`PASTOR_EMAIL` no env) |
| **Role em `profiles`** | `membro` | `pastor` |
| **Sede / grupo** | Obrigatórios | NULL |
| **Destino após login** | `/leitura` | `/pastor` |

---

## Setup Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. Execute o SQL em [`supabase/migrations/001_initial.sql`](supabase/migrations/001_initial.sql) e [`002_username_check.sql`](supabase/migrations/002_username_check.sql) no **SQL Editor**
3. Desabilite confirmação de email: **Authentication → Providers → Email → Confirm email: OFF**
4. Configure `.env.local` (ver variáveis abaixo)
5. Crie o usuário pastor (seção acima) ou siga [`supabase/seed-pastor.sql`](supabase/seed-pastor.sql)
6. Em produção: **Authentication → URL Configuration** — adicione a URL da Vercel em **Site URL** e **Redirect URLs**

### Onde pegar as chaves

**Project Settings → API Keys**

| Variável | Onde pegar |
|----------|------------|
| `NEXT_PUBLIC_SUPABASE_URL` | **Data API** ou **General** → Project URL (`https://xxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Publishable key** → default |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret keys** → default (opcional no v1) |

### Estrutura inicial (seed)

```text
Curitiba
  ├── Batel
  └── Juvevé

Balneário Camboriú
  └── (sem grupos)
```

Grupos sempre pertencem a uma sede. Planos de leitura são **por grupo**, não por sede.

---

## Rotas

| Perfil | Rotas |
|--------|-------|
| Público | `/`, `/login`, `/cadastro` |
| Membro | `/leitura` |
| Pastor | `/pastor`, `/pastor/sede/[slug]`, `/pastor/sede/[slug]/grupo/[grupoSlug]`, `/pastor/.../membro/[userId]` |

---

## Atualizar planos de leitura

Na v1, edite diretamente no Supabase (tabela `planos_leitura`):

- Um registro por **grupo + mês** (`mes` = `YYYY-MM`)
- Campo `semanas` em JSON (mesmo formato de [`data/planos.ts`](data/planos.ts))

Fallback: se não houver plano no Supabase, o app usa [`data/planos.ts`](data/planos.ts).

### Abreviações dos livros

Consulte a API: `GET https://www.abibliadigital.com.br/api/books`

Exemplos: `gn`, `sl`, `mt`, `jo`, `rm`, `1tm`, `2tm`, `fm`, `tt`.

---

## Deploy na Vercel

1. Faça push da branch `develop` para o GitHub
2. A Vercel faz deploy automaticamente se o repo estiver conectado
3. Configure as variáveis em **Settings → Environment Variables** (o `.env.local` **não** sobe pro GitHub):

| Variável | Production | Preview |
|----------|------------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Sim | Sim |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sim | Sim |
| `BIBLE_API_TOKEN` | Opcional | Opcional |

4. No Supabase, adicione a URL da Vercel em **Authentication → URL Configuration**
5. Redeploy após configurar as variáveis

Não é necessário ativar Edge Functions no Supabase — o app usa Auth + PostgreSQL via API.

---

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|----------|-------------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Sim | URL do projeto (`https://xxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sim | Publishable key (anon) |
| `SUPABASE_SERVICE_ROLE_KEY` | Não | Secret key (não usada no v1) |
| `PASTOR_EMAIL` | Sim (prod) | Username do pastor (login e reserva no cadastro) |
| `PASTOR_PASSWORD` | Não | Referência para criar o usuário no Supabase Auth |
| `BIBLE_API_TOKEN` | Não | Token da ABibliaDigital |

---

## Stack

- Next.js 16 + TypeScript
- Supabase Auth + PostgreSQL
- Tailwind CSS 4
- Framer Motion
- ABibliaDigital API (NVI)

## Branches

- `main` — versão estável (sem auth)
- `develop` — implementação com Supabase, auth e painel do pastor
