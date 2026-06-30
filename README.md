# Leitura Mensal

Landing page para plano de leitura bíblica mensal. O texto é carregado via [ABibliaDigital](https://www.abibliadigital.com.br/) (NVI) e o progresso fica salvo no navegador (`localStorage`).

## Desenvolvimento

```bash
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Atualizar a leitura do mês

Edite [`data/planos.ts`](data/planos.ts) e adicione uma nova entrada:

```typescript
"2025-08": {
  id: "2025-08",
  titulo: "Leitura de Agosto",
  semanas: [ /* ... */ ],
},
```

A página usa o plano do mês atual (`YYYY-MM`). Se não existir, exibe o plano mais recente cadastrado.

### Abreviações dos livros

Consulte a API: `GET https://www.abibliadigital.com.br/api/books`

Exemplos: `gn`, `sl`, `mt`, `jo`, `rm`, `1tm`, `2tm`, `fm`, `tt`.

## Deploy na Vercel

1. Faça push para o GitHub
2. Importe o repositório na [Vercel](https://vercel.com)
3. (Opcional) Configure `BIBLE_API_TOKEN` nas variáveis de ambiente

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|----------|-------------|-----------|
| `BIBLE_API_TOKEN` | Não | Token da ABibliaDigital para requisições ilimitadas |

## Stack

- Next.js 16 + TypeScript
- Tailwind CSS 4
- Framer Motion
- ABibliaDigital API (NVI)
