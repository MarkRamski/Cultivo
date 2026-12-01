# Projeto Cultivo

Marketplace agroecológico de vendedor único com carteira em **Reais (R$)**, moeda solidária (**Fagulha** e **Faísca**), logística de entregas na cidade e espaço comunitário.

## Estrutura do Repositório

- `docs/` — [Arquitetura](docs/ARQUITETURA.md) e [Modelagem PostgreSQL](docs/schema.sql).
- `prototipo/` — Protótipo visual navegável integrado (App Android + Painel Web) em HTML/CSS/JS puro.
- `backend/` — API REST em Node.js 20+ (sem dependências externas para desenvolvimento imediato) com testes automatizados via `node --test`.
- `mobile/` — Estrutura inicial do aplicativo Android em **React Native + Expo**.
- `web/` — Estrutura inicial do Painel Administrativo Web em **Next.js**.

## Como rodar o Backend e os Testes agora

```bash
# Rodar testes automatizados da API
node --test backend/test/api.test.js

# Subir servidor da API na porta 3001
node backend/src/server.js
```

## Subindo o Banco PostgreSQL (Opcional / Produção)

```bash
docker compose up -d
```

## Próximo passo para o App Mobile e Painel Web

Instalar o gerenciador de pacotes (`npm` ou `pnpm` via `corepack enable`) e rodar `npm install` dentro de `mobile/` e `web/`.
