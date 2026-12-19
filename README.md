<div align="center">

# 🌱 Cultivo

**Marketplace agroecológico de vendedor único** com carteira em Reais, moeda solidária, logística de entregas na cidade e espaço comunitário.

*App mobile (Expo) · Painel de gestão (Next.js) · API REST (Node.js)*

</div>

---

## Telas

| App — Início | App — Mercado |
|:---:|:---:|
| ![Início](docs/screenshots/01-app-inicio.jpg) | ![Mercado](docs/screenshots/02-app-mercado.jpg) |

| App — Carteira | App — Comunidade |
|:---:|:---:|
| ![Carteira](docs/screenshots/03-app-carteira.jpg) | ![Comunidade](docs/screenshots/04-app-comunidade.jpg) |

| Painel — Visão Geral | Painel — Acessos & Comunidade |
|:---:|:---:|
| ![Visão Geral](docs/screenshots/05-painel-visao-geral.jpg) | ![Acessos](docs/screenshots/06-painel-acessos.jpg) |

---

## Funcionalidades

**App mobile (Android/iOS/Web via Expo)**
- Cadastro e login com sessão persistente
- Mercado com busca, categorias e sacola
- Carteira com saldo em **Reais (R$)** e moeda solidária (**Fagulha**/**Faísca**), extrato, recarga via PIX e transferências
- Pedidos com escolha de pagamento (saldo, PIX ou moeda solidária) e acompanhamento de status
- Comunidade com publicações por perfil: **Coluna**, **Projeto Social** ou **Agradecimento** — publicar é liberado conforme os papéis do usuário
- Central de notificações com badge de não-lidas
- Ocultar valores (privacidade ao usar na rua)
- Acessibilidade (roles, labels e tamanhos de toque)

**Painel de gestão (Web)**
- Visão Geral: volume de pedidos, carteiras e indicadores
- Gestão de produtos e status de pedidos
- **Gestão de papéis múltiplos** — marque/desmarque Cliente, Colunista, Entregador e Admin por participante (mesmo usuário pode ter vários papéis)

**API REST (Node.js)**
- Testes automatizados com `node --test` (4 suítes)
- Autenticação por token Bearer (scrypt nas senhas)
- **RBAC endurecido**: toda escrita exige sessão; papéis/propriedade validados em cada rota
- CORS liberado para o app e o painel

---

## Estrutura do Repositório

| Pasta | Conteúdo |
|---|---|
| `docs/` | [Arquitetura](docs/ARQUITETURA.md), [modelagem PostgreSQL](docs/schema.sql) e prints das telas |
| `prototipo/` | Protótipo visual navegável (App + Painel) em HTML/CSS/JS puro — referência do design |
| `backend/` | API REST em Node.js 20+ sem dependências externas, com testes via `node --test` |
| `mobile/` | App em **React Native + Expo** (ícones via `react-native-svg`) |
| `web/` | Painel administrativo em **Next.js** |

---

## Como Rodar

Requisitos: **Node.js 20+**.

São **3 terminais** — um para cada serviço:

### 1. API (porta 3001)

```bash
cd backend
npm start
```

> Os dados de demonstração são criados automaticamente na primeira execução. Para **resetar**, apague `backend/data/runtime-db.json` e reinicie.

### 2. Painel Web (porta 3002)

```bash
cd web
npm install
npx next dev -p 3002
```

Acesse `http://localhost:3002`. A página **Acessos & Comunidade** pede login de admin (conta demo abaixo).

### 3. App Mobile (porta 8123)

```bash
cd mobile
npm install
npx expo start --web
```

> **URL da API:** crie o arquivo `mobile/.env` (use o `.env.example` como modelo) com `EXPO_PUBLIC_API_URL=http://SEU_IP:3001` — use o IP da sua máquina na rede local quando testar no celular. Sem `.env`, o app tenta `http://192.168.0.22:3001`.

### 4. Testes da API

```bash
cd backend
npm test
```

> **Deploy (produção):** veja o guia em [docs/DEPLOY.md](docs/DEPLOY.md) (API + Postgres + painel na Vercel, variáveis de ambiente e checklist).

---

## Contas Demo

Senha de todas: **`cultivo123`**

| E-mail | Papéis |
|---|---|
| `ana.silva@email.com` | Cliente |
| `joao.pereira@email.com` | Colunista + Cliente |
| `maria.oli@email.com` | Colunista + Cliente |
| `carlos.souza@email.com` | Entregador + Cliente |
| `contato@cultivo.org` | **Admin** |

---

## Stack

- **Mobile:** React Native + Expo · TypeScript · react-native-svg (ícones estilo Lucide)
- **Painel:** Next.js (App Router) · TypeScript
- **API:** Node.js puro (zero dependências de runtime) · `node --test`
- **Banco (produção):** PostgreSQL via `docker compose up -d` (script em `docs/schema.sql`)

---

## Decisões Técnicas

- **Papéis múltiplos:** cada usuário tem `roles: string[]` + um papel principal (`role`) para compatibilidade. Um colunista também é cliente — o app libera publicar Coluna/Projeto Social conforme os papéis.
- **Duas moedas:** Reais (saldo em centavos) + moeda solidária (**Fagulha** para o produtor, **Faísca** para reconhecimento na comunidade), com ledger de movimentações.
- **RBAC:** leituras (GET) abertas para o painel; toda escrita (POST/PATCH) exige token, e cada rota valida papel e propriedade (dono ou admin).
- **Senhas:** scrypt com salt; nunca expostas pela API.
- **Design:** o `prototipo/` é a fonte da verdade visual — o app foi implementado replicando-o.
