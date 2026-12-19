# Deploy (Etapa A4) — Cultivo

Guia prático para colocar a **API + Banco + Painel** no ar com HTTPS. O app mobile aponta para a URL da API (`EXPO_PUBLIC_API_URL`).

## Visão geral

| Parte | Onde publicar | Observação |
|---|---|---|
| Banco (PostgreSQL) | Render Postgres / Neon / Supabase / Railway | crie o banco e pegue a `DATABASE_URL` |
| API (Node) | Render / Railway / Fly.io | usa `backend/Dockerfile` ou `npm start` |
| Painel Web (Next.js) | Vercel | pasta `web/` |
| App mobile | EAS + Play Store (etapa D) | por enquanto aponta para a API publicada |

---

## 1) Banco PostgreSQL (gerenciado)

1. Crie um banco Postgres (Render/Neon/Supabase/Railway).
2. Copie a **connection string** (formato `postgres://USUARIO:SENHA@HOST:5432/BANCO`).
3. Aplique o schema do app (uma vez) no banco criado:

```bash
# a partir da sua máquina, com psql instalado (ou pelo painel SQL do provedor)
psql "SUA_DATABASE_URL" -f docs/02-app-schema.sql
```

> `docs/02-app-schema.sql` é o schema que a API usa (tabelas `app_*` + sessões). O `docs/schema.sql` é a modelagem de referência/produção mais ampla.

## 2) API (Node) — Render (exemplo)

1. Suba o repositório no GitHub (já feito).
2. No Render: **New > Web Service** > conecte o repo.
3. Configurações:
   - **Root Directory:** `backend`
   - **Runtime:** Docker (usa o `backend/Dockerfile`) — ou Node com Build `npm install` e Start `npm start`
   - **Health Check Path:** `/health`
4. Variáveis de ambiente (Environment):

   - `DATABASE_URL` = (a connection string do passo 1)
   - `PORT` = `3001` (o Render injeta `PORT` automaticamente; a API já respeita)
   - `CORS_ORIGIN` = `https://SEU-PAINEL.vercel.app,https://SEU-DOMINIO` (origens permitidas, separadas por vírgula)

5. Deploy. Teste:
   - `https://SUA-API.onrender.com/health` → `{"ok":true,"service":"cultivo-api"}`

> A API cria os dados de demonstração (seed) automaticamente **só quando o banco está vazio**.

## 3) Painel Web — Vercel

1. No Vercel: **New Project** > importe o repo.
2. Configurações:
   - **Root Directory:** `web`
   - Framework: Next.js (detecta automático)
3. Variáveis de ambiente:
   - `NEXT_PUBLIC_CULTIVO_API_URL` = `https://SUA-API.onrender.com` (usada no navegador)
   - `CULTIVO_API_URL` = `https://SUA-API.onrender.com` (usada server-side)
4. Deploy. Acesse o painel e entre em **Acessos & Comunidade** com a conta admin.

## 4) App mobile (apontar para a API publicada)

No `mobile/.env` (ou na configuração de build EAS):
```
EXPO_PUBLIC_API_URL=https://SUA-API.onrender.com
```

Para gerar o app instalável (quando chegar na etapa D):
```bash
cd mobile
npm install -g eas-cli
eas build --platform android --profile preview
```
(criar `eas.json` e configurar conta Expo/Play Console — etapa D).

## 5) Checklist de produção (importante)

- [ ] `CORS_ORIGIN` definido com os domínios reais (não deixar `*` em produção).
- [ ] `DATABASE_URL` apontando para banco gerenciado (com backup automático do provedor).
- [ ] HTTPS ativo (Render/Vercel fornecem).
- [ ] Trocar/remover contas demo e senha `cultivo123` antes de operar com pessoas reais.
- [ ] Confirmar que `/health` responde 200 (usado pelo healthcheck).
- [ ] Backups do banco habilitados no provedor.

## 6) Rodando local (resumo)

```bash
docker compose up -d                       # banco
cd backend && cp .env.example .env && npm install && npm start
cd web && npm install && npx next dev -p 3002
cd mobile && npm install && npx expo start --web
```
