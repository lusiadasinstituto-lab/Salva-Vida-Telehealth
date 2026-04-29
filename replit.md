# SalvaVidaX

Plataforma de telemedicina para países lusófonos africanos (Angola, Moçambique, Cabo Verde, Guiné-Bissau).

## Estrutura

Monorepo pnpm com dois artifacts principais:

- `artifacts/salvavidax` — Frontend React + Vite + TailwindCSS v4 + shadcn/ui (preview path `/`).
- `artifacts/api-server` — Backend Node/Express + Drizzle ORM + Socket.io (preview path `/api`).
- `lib/api-spec` — Contrato OpenAPI (única fonte de verdade) + codegen via Orval.
- `lib/api-client-react` / `lib/api-zod` — Hooks React Query e schemas Zod gerados.
- `lib/db` — Schema Drizzle e migrações para PostgreSQL.

## Funcionalidades

### Modo Demo (`/demo`)
Modo totalmente frontend (sem backend) acessível sem login, com escolha de papel (Paciente / Médico / Administração). Usa o `DemoContext` em `src/demo/DemoContext.tsx` para todo o estado.

### Modo Real (`/app`)
Requer login. Usa todos os hooks da API em `@workspace/api-client-react`:

- Autenticação por email/password com bcrypt; o `userId` é guardado em `localStorage` e enviado como `Authorization: Bearer <userId>` ou header `x-user-id`.
- Triagem por IA por palavras-chave (`POST /api/ai/triage`) que sugere especialidade + médico principal + alternativas.
- Consultas com chat em tempo real via Socket.io (`/socket.io`).
- Receitas em PDF (jsPDF).
- Sinais vitais com gráficos Recharts.
- Sistema de créditos (mensal 9000Kz / anual 90000Kz / avulso 3000Kz, especialista 2 créditos, geral 1, primeira consulta gratuita).
- Carteira do médico com split 70/30.
- Farmácia com tracking de encomendas (90% farmácia / 10% plataforma).
- Painel de administração com aprovação de médicos e pagamento de salários.

## Comandos importantes

- `pnpm run typecheck` — Type-check completo do monorepo.
- `pnpm --filter @workspace/api-spec run codegen` — Regerar hooks após mudanças no OpenAPI.
- `pnpm --filter @workspace/db run push` — Aplicar schema à base de dados PostgreSQL.
- `cd artifacts/api-server && pnpm exec tsx src/seed.ts` — Popular dados de demonstração.

## Credenciais demo (após seed)
- **Admin**: admin@salvavidax.ao / admin123
- **Paciente**: joana@exemplo.ao / paciente123
- **Médico**: aurora@salvavidax.demo / medico123 (e outros 7 médicos com a mesma password)

## Notas técnicas
- O proxy global do Replit precisa que o serviço da API exponha tanto `/api` como `/socket.io` em `artifact.toml`.
- O middleware `attachUser` aceita o `userId` em `x-user-id` ou em `Authorization: Bearer`.
- Cada acção em modo demo simula latência (300-800ms) para se assemelhar a uma chamada de rede real.
- Tipografia: Fraunces (display, serif) + Inter (texto). Paleta urbana: terracota, verde-musgo, ocre, azul-noite.
