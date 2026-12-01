const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROLES = ["customer", "columnist", "driver", "admin"];

const ROLE_LABELS = {
  customer: "Cliente",
  columnist: "Colunista",
  driver: "Entregador",
  admin: "Administrador",
};

// Um participante pode ter vários papéis ao mesmo tempo (ex.: colunista que
// também é cliente, entregador que também compra). `role` continua sendo o
// papel principal (exibição padrão / compat com o painel web) e `roles` é a
// lista completa usada nas verificações de permissão.
function normalizeRoles(user) {
  if (!Array.isArray(user.roles) || user.roles.length === 0) {
    user.roles = user.role ? [user.role] : ["customer"];
  }
  if (user.role && !user.roles.includes(user.role)) user.roles.unshift(user.role);
  if (!user.role) user.role = user.roles[0];
  return user.roles;
}

function hasRole(user, role) {
  if (!user) return false;
  const roles = Array.isArray(user.roles) && user.roles.length ? user.roles : [user.role];
  return roles.includes(role);
}

// --- Senhas (scrypt do próprio Node, sem dependências externas) ---
// Formato armazenado: "scrypt:<salt>:<hash em hex>"
const DEMO_PASSWORD = "cultivo123";
const SCRYPT_KEYLEN = 64;

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, SCRYPT_KEYLEN).toString("hex");
  return `scrypt:${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored) return false;
  const [scheme, salt, hash] = String(stored).split(":");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const calc = crypto.scryptSync(String(password), salt, SCRYPT_KEYLEN);
  const expected = Buffer.from(hash, "hex");
  if (calc.length !== expected.length) return false;
  return crypto.timingSafeEqual(calc, expected);
}

// Remove dados sensíveis antes de devolver um usuário para a API.
function publicUser(user) {
  if (!user) return user;
  const { passwordHash, ...rest } = user;
  void passwordHash;
  return rest;
}

function createInitialData() {
  // Dados de demonstração — espelham o protótipo web (prototipo/store.js)
  // para que o app e o painel já abram com saldo, estoque, pedidos e posts.
  const MIN = 60 * 1000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;
  const ago = (ms) => new Date(Date.now() - ms).toISOString();
  // Salt fixo só no seed (custo de hash é pago uma vez no boot do servidor).
  const demoPasswordHash = hashPassword(DEMO_PASSWORD, "cultivo-demo-salt");

  return {
    users: [
      {
        id: "u_ana",
        name: "Ana Silva",
        handle: "@anasilva",
        email: "ana.silva@email.com",
        passwordHash: demoPasswordHash,
        role: "customer",
        roles: ["customer"],
        notificationsEnabled: true,
        neighborhood: "Centro",
        address: "Rua das Palmeiras, 142 - Centro",
        brlBalanceCents: 8500,
        fagulhas: 1,
        faiscas: 18,
      },
      {
        id: "u_joao",
        name: "João Pereira",
        handle: "@joaop",
        email: "joao.pereira@email.com",
        passwordHash: demoPasswordHash,
        role: "columnist",
        roles: ["columnist", "customer"],
        notificationsEnabled: true,
        neighborhood: "Jardim América",
        address: "Av. Brasil, 890 - Jardim América",
        brlBalanceCents: 12000,
        fagulhas: 2,
        faiscas: 12,
      },
      {
        id: "u_maria",
        name: "Maria Oliveira",
        handle: "@mariaoli",
        email: "maria.oli@email.com",
        passwordHash: demoPasswordHash,
        role: "columnist",
        roles: ["columnist", "customer"],
        notificationsEnabled: true,
        neighborhood: "Vila Nova",
        address: "Rua Ipê Amarelo, 45 - Vila Nova",
        brlBalanceCents: 4250,
        fagulhas: 0,
        faiscas: 25,
      },
      {
        id: "u_carlos",
        name: "Carlos Souza",
        handle: "@carloss",
        email: "carlos.souza@email.com",
        passwordHash: demoPasswordHash,
        role: "driver",
        roles: ["driver", "customer"],
        notificationsEnabled: true,
        neighborhood: "São José",
        address: "Travessa da Horta, 19 - São José",
        brlBalanceCents: 3000,
        fagulhas: 1,
        faiscas: 6,
      },
      {
        id: "u_admin",
        name: "Coordenação Cultivo",
        handle: "@cultivo",
        email: "contato@cultivo.org",
        passwordHash: demoPasswordHash,
        role: "admin",
        roles: ["admin", "customer"],
        notificationsEnabled: true,
        neighborhood: "Centro",
        address: "Sede Comunitária Cultivo",
        brlBalanceCents: 0,
        fagulhas: 0,
        faiscas: 0,
      },
    ],
    products: [
      {
        id: "p_cesta",
        name: "Cesta Agroecológica (10 itens)",
        category: "Cestas",
        emoji: "🧺",
        unit: "1 cesta com 10 itens",
        description:
          "Colheita da semana: 10 itens variados (hortaliças, frutas e leguminosas) direto das famílias agricultoras do entorno.",
        priceBrlCents: 5500,
        priceFagulhas: 1,
        priceFaiscas: 20,
        stock: 18,
        storage: "ambient",
        isBasket: true,
        available: true,
      },
      {
        id: "p_alface",
        name: "Alface Crespa",
        category: "Hortaliças",
        emoji: "🥬",
        unit: "1 pé",
        description: "Colhida na terça e quinta, sem agrotóxicos. Ideal para saladas e sanduíches.",
        priceBrlCents: 400,
        priceFagulhas: 0,
        priceFaiscas: 2,
        stock: 42,
        storage: "ambient",
        isBasket: false,
        available: true,
      },
      {
        id: "p_cheiro",
        name: "Cheiro-Verde",
        category: "Hortaliças",
        emoji: "🌿",
        unit: "1 maço",
        description: "Cebolinha e salsinha frescas, colhidas no dia da entrega.",
        priceBrlCents: 250,
        priceFagulhas: 0,
        priceFaiscas: 1,
        stock: 50,
        storage: "ambient",
        isBasket: false,
        available: true,
      },
      {
        id: "p_banana",
        name: "Cacho de Banana Prata",
        category: "Frutas",
        emoji: "🍌",
        unit: "1 cacho",
        description: "Banana prata madura no ponto, produzida sem uso de defensivos químicos.",
        priceBrlCents: 1000,
        priceFagulhas: 0,
        priceFaiscas: 5,
        stock: 20,
        storage: "ambient",
        isBasket: false,
        available: true,
      },
      {
        id: "p_mamao",
        name: "Mamão Formosa",
        category: "Frutas",
        emoji: "🥭",
        unit: "1 unidade",
        description: "Mamão formosa doce, colhido maduro para adoçar a semana.",
        priceBrlCents: 600,
        priceFagulhas: 0,
        priceFaiscas: 2,
        stock: 24,
        storage: "ambient",
        isBasket: false,
        available: true,
      },
      {
        id: "p_feijao",
        name: "Feijão Carioca Agroecológico",
        category: "Leguminosas",
        emoji: "🫘",
        unit: "1 kg",
        description: "Feijão de safra colhido e beneficiado pela família agricultora parceira.",
        priceBrlCents: 1100,
        priceFagulhas: 0,
        priceFaiscas: 4,
        stock: 30,
        storage: "ambient",
        isBasket: false,
        available: true,
      },
      {
        id: "p_mandioca",
        name: "Mandioca Descascada",
        category: "Leguminosas",
        emoji: "🥔",
        unit: "1 kg",
        description: "Mandioca fresca já descascada, pronta para cozinhar.",
        priceBrlCents: 800,
        priceFagulhas: 0,
        priceFaiscas: 3,
        stock: 16,
        storage: "ambient",
        isBasket: false,
        available: true,
      },
    ],
    // Extrato da Ana — mesma sequência do protótipo (R$, Fagulhas e Faíscas)
    ledger: [
      {
        id: "l_1",
        userId: "u_ana",
        type: "in",
        unit: "fagulha",
        amount: 1,
        reason: "Trabalho voluntário",
        description: "Mutirão de plantio e compostagem (Sábado)",
        createdAt: ago(1 * DAY),
      },
      {
        id: "l_2",
        userId: "u_ana",
        type: "in",
        unit: "faisca",
        amount: 12,
        reason: "Reconhecimento",
        description: "Apoio na organização das cestas da semana",
        createdAt: ago(2 * DAY),
      },
      {
        id: "l_brl_1",
        userId: "u_ana",
        type: "in",
        unit: "brl_cents",
        amount: 10000,
        reason: "Adição via PIX",
        description: "Recarga de conta Cultivo",
        createdAt: ago(3 * DAY),
      },
      {
        id: "l_3",
        userId: "u_ana",
        type: "in",
        unit: "faisca",
        amount: 10,
        reason: "Transferência recebida",
        description: "Enviado por João Pereira (@joaop)",
        createdAt: ago(5 * DAY),
      },
      {
        id: "l_4",
        userId: "u_ana",
        type: "out",
        unit: "faisca",
        amount: 4,
        reason: "Compra no Cultivo",
        description: "Pedido #CLT-1038 (Alface + Mamão)",
        createdAt: ago(6 * DAY),
      },
      {
        id: "l_brl_2",
        userId: "u_ana",
        type: "out",
        unit: "brl_cents",
        amount: 1500,
        reason: "Compra no Cultivo",
        description: "Pedido #CLT-1035 (Feijão + Alface)",
        createdAt: ago(7 * DAY),
      },
      {
        id: "l_5",
        userId: "u_joao",
        type: "out",
        unit: "faisca",
        amount: 10,
        reason: "Transferência enviada",
        description: "Enviada para Ana Silva",
        createdAt: ago(5 * DAY),
      },
    ],
    notifications: [
      {
        id: "n_1",
        userId: "u_ana",
        title: "Ciclo da semana aberto",
        body: "Pedidos para a Entrega Fixa de Sexta-feira ficam abertos até Quinta, 18h.",
        read: false,
        createdAt: ago(4 * HOUR),
      },
      {
        id: "n_2",
        userId: "u_ana",
        title: "Pedido #CLT-1045 saiu para entrega",
        body: "Entregador a caminho — janela das 08h às 13h.",
        read: false,
        createdAt: ago(1 * HOUR),
      },
      {
        id: "n_3",
        userId: "u_ana",
        title: "Crédito recebido: 1 Fagulha",
        body: "Você recebeu 1 Fagulha por Trabalho voluntário no mutirão de sábado.",
        read: true,
        createdAt: ago(1 * DAY),
      },
    ],
    communityPosts: [
      {
        id: "post_1",
        authorId: "u_joao",
        authorName: "João Pereira",
        authorRole: "columnist",
        category: "Coluna",
        title: "Por que comprar direto do produtor transforma o bairro",
        body: "Quando escolhemos alimentos agroecológicos locais, reduzimos intermediários, preservamos nascentes e fortalecemos famílias agricultoras da nossa cidade.",
        createdAt: ago(1 * DAY),
        comments: [
          {
            id: "c_1",
            authorName: "Maria Oliveira",
            body: "Excelente reflexão, João. O sabor das hortaliças colhidas na semana faz toda a diferença.",
            createdAt: ago(22 * HOUR),
          },
          {
            id: "c_2",
            authorName: "Ana Silva",
            body: "Concordo! E poder acompanhar as entregas fixas facilita muito o planejamento em casa.",
            createdAt: ago(10 * HOUR),
          },
        ],
      },
      {
        id: "post_2",
        authorId: "u_maria",
        authorName: "Maria Oliveira",
        authorRole: "columnist",
        category: "Projeto Social",
        title: "Mutirão de compostagem comunitária — Sábado às 9h",
        body: "Vamos ampliar os canteiros da horta urbana do São José. Participantes recebem reconhecimento em Faíscas/Fagulhas e café solidário.",
        createdAt: ago(3 * DAY),
        comments: [
          {
            id: "c_3",
            authorName: "Carlos Souza",
            body: "Estarei lá ajudando no transporte das mudas!",
            createdAt: ago(3 * DAY + 40 * MIN),
          },
        ],
      },
      {
        id: "post_3",
        authorId: "u_ana",
        authorName: "Ana Silva",
        authorRole: "customer",
        category: "Agradecimento",
        title: "Agradecimento pela cesta da última sexta",
        body: "Muito obrigada à equipe da colheita e ao entregador. Chegou tudo fresco e bem embalado.",
        createdAt: ago(4 * DAY),
        comments: [],
      },
    ],
    orders: [
      {
        id: "o_1045",
        code: "CLT-1045",
        userId: "u_ana",
        customerName: "Ana Silva",
        neighborhood: "Centro",
        address: "Rua das Palmeiras, 142 - Centro",
        items: [
          { productId: "p_alface", name: "Alface Crespa", qty: 2 },
          { productId: "p_cheiro", name: "Cheiro-Verde", qty: 1 },
        ],
        totalBrlCents: 1050,
        payMode: "pix_manual",
        status: "out_for_delivery",
        routeId: "r_1",
        createdAt: ago(1 * HOUR),
      },
      {
        id: "o_1044",
        code: "CLT-1044",
        userId: "u_ana",
        customerName: "Ana Silva",
        neighborhood: "Centro",
        address: "Rua das Palmeiras, 142 - Centro",
        items: [{ productId: "p_cesta", name: "Cesta Agroecológica (10 itens)", qty: 1 }],
        totalBrlCents: 5500,
        payMode: "brl_wallet",
        status: "preparing",
        routeId: null,
        createdAt: ago(2 * HOUR),
      },
      {
        id: "o_1043",
        code: "CLT-1043",
        userId: "u_carlos",
        customerName: "Carlos Souza",
        neighborhood: "São José",
        address: "Travessa da Horta, 19 - São José",
        items: [{ productId: "p_cesta", name: "Cesta Agroecológica (10 itens)", qty: 1 }],
        totalBrlCents: 5500,
        payMode: "pix_manual",
        status: "confirmed",
        routeId: null,
        createdAt: ago(2 * HOUR + 30 * MIN),
      },
      {
        id: "o_1042",
        code: "CLT-1042",
        userId: "u_maria",
        customerName: "Maria Oliveira",
        neighborhood: "Vila Nova",
        address: "Rua Ipê Amarelo, 45 - Vila Nova",
        items: [
          { productId: "p_alface", name: "Alface Crespa", qty: 2 },
          { productId: "p_cheiro", name: "Cheiro-Verde", qty: 2 },
          { productId: "p_feijao", name: "Feijão Carioca Agroecológico", qty: 1 },
        ],
        totalBrlCents: 2400,
        payMode: "fagulha_faisca",
        status: "preparing",
        routeId: "r_1",
        createdAt: ago(3 * HOUR),
      },
      {
        id: "o_1041",
        code: "CLT-1041",
        userId: "u_joao",
        customerName: "João Pereira",
        neighborhood: "Jardim América",
        address: "Av. Brasil, 890 - Jardim América",
        items: [
          { productId: "p_cesta", name: "Cesta Agroecológica (10 itens)", qty: 1 },
          { productId: "p_banana", name: "Cacho de Banana Prata", qty: 1 },
        ],
        totalBrlCents: 6500,
        payMode: "fagulha_faisca",
        status: "confirmed",
        routeId: "r_1",
        createdAt: ago(4 * HOUR),
      },
      {
        id: "o_1038",
        code: "CLT-1038",
        userId: "u_ana",
        customerName: "Ana Silva",
        neighborhood: "Centro",
        address: "Rua das Palmeiras, 142 - Centro",
        items: [
          { productId: "p_alface", name: "Alface Crespa", qty: 1 },
          { productId: "p_mamao", name: "Mamão Formosa", qty: 1 },
        ],
        totalBrlCents: 1000,
        payMode: "fagulha_faisca",
        status: "delivered",
        routeId: null,
        createdAt: ago(6 * DAY),
      },
      {
        id: "o_1035",
        code: "CLT-1035",
        userId: "u_ana",
        customerName: "Ana Silva",
        neighborhood: "Centro",
        address: "Rua das Palmeiras, 142 - Centro",
        items: [
          { productId: "p_feijao", name: "Feijão Carioca Agroecológico", qty: 1 },
          { productId: "p_alface", name: "Alface Crespa", qty: 1 },
        ],
        totalBrlCents: 1500,
        payMode: "brl_wallet",
        status: "delivered",
        routeId: null,
        createdAt: ago(7 * DAY),
      },
    ],
    routes: [
      {
        id: "r_1",
        title: "Rota Sexta — Manhã (Entregador Lucas)",
        driver: "Lucas Mendes",
        status: "planned",
        stopOrderIds: ["o_1041", "o_1042", "o_1045"],
      },
    ],
  };
}

function createDb({ persistPath = null } = {}) {
  let data = createInitialData();
  // Bancos gravados por versões anteriores podem não ter `roles` — normaliza no boot.
  data.users.forEach(normalizeRoles);

  // Sessões de login (token → usuário). Ficam só em memória: não vão para o disco.
  const sessions = new Map();
  const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

  function createSession(userId) {
    const token = crypto.randomBytes(24).toString("hex");
    sessions.set(token, { userId, createdAt: Date.now() });
    return token;
  }

  if (persistPath && fs.existsSync(persistPath)) {
    try {
      data = JSON.parse(fs.readFileSync(persistPath, "utf8"));
    } catch {
      data = createInitialData();
    }
  }

  function save() {
    if (!persistPath) return;
    fs.mkdirSync(path.dirname(persistPath), { recursive: true });
    fs.writeFileSync(persistPath, JSON.stringify(data, null, 2));
  }

  function notify(userId, title, body) {
    const user = data.users.find((u) => u.id === userId);
    if (!user || !user.notificationsEnabled) return;
    data.notifications.unshift({
      id: "n_" + crypto.randomUUID().slice(0, 8),
      userId,
      title,
      body,
      read: false,
      createdAt: new Date().toISOString(),
    });
  }

  return {
    ROLES,
    getState: () => data,
    publicUser,

    // --- Autenticação ---
    login({ email, password }) {
      const clean = String(email || "").trim().toLowerCase();
      const user = data.users.find((u) => u.email === clean);
      if (!user || !verifyPassword(password, user.passwordHash)) {
        return { error: "E-mail ou senha inválidos.", status: 401 };
      }
      return { user: publicUser(user), token: createSession(user.id), status: 200 };
    },

    resolveToken(token) {
      if (!token) return null;
      const sess = sessions.get(String(token));
      if (!sess) return null;
      if (Date.now() - sess.createdAt > SESSION_TTL_MS) {
        sessions.delete(String(token));
        return null;
      }
      return data.users.find((u) => u.id === sess.userId) || null;
    },

    logout(token) {
      if (token) sessions.delete(String(token));
      return { status: 200 };
    },

    // Perfil do usuário logado (dados básicos + preferência de notificações)
    updateProfile(userId, patch = {}) {
      const user = data.users.find((u) => u.id === userId);
      if (!user) return { error: "Usuário não encontrado.", status: 404 };
      if (typeof patch.name === "string" && patch.name.trim()) user.name = patch.name.trim();
      if (typeof patch.neighborhood === "string" && patch.neighborhood.trim()) {
        user.neighborhood = patch.neighborhood.trim();
      }
      if (typeof patch.address === "string" && patch.address.trim()) user.address = patch.address.trim();
      if (typeof patch.notificationsEnabled === "boolean") {
        user.notificationsEnabled = patch.notificationsEnabled;
      }
      save();
      return { user: publicUser(user), status: 200 };
    },

    registerUser({ name, email, neighborhood, address, notificationsEnabled = true, password }) {
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!name || !cleanEmail) return { error: "Nome e e-mail são obrigatórios.", status: 400 };
      if (data.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return { error: "E-mail já cadastrado.", status: 409 };
      }
      const user = {
        id: "u_" + crypto.randomUUID().slice(0, 8),
        name: String(name).trim(),
        handle: "@" + String(name).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12),
        email: cleanEmail,
        passwordHash: password ? hashPassword(password) : undefined,
        role: "customer",
        roles: ["customer"],
        notificationsEnabled: Boolean(notificationsEnabled),
        neighborhood: String(neighborhood || "Centro").trim(),
        address: String(address || "Endereço na cidade").trim(),
        brlBalanceCents: 0,
        fagulhas: 0,
        faiscas: 0,
      };
      data.users.push(user);
      notify(user.id, "Bem-vindo(a) ao Cultivo", "Seu cadastro foi realizado com sucesso.");
      save();
      const token = user.passwordHash ? createSession(user.id) : undefined;
      return { user: publicUser(user), token, status: 201 };
    },

    setUserRole(userId, role) {
      if (!ROLES.includes(role)) return { error: "Nível de acesso inválido.", status: 400 };
      const user = data.users.find((u) => u.id === userId);
      if (!user) return { error: "Usuário não encontrado.", status: 404 };
      normalizeRoles(user);
      user.role = role;
      if (!user.roles.includes(role)) user.roles.unshift(role);
      notify(user.id, "Nível de acesso atualizado", `Seu perfil agora é: ${role}.`);
      save();
      return { user: publicUser(user), status: 200 };
    },

    // Papéis múltiplos: um mesmo participante pode ser colunista E cliente,
    // entregador E cliente etc. `roles[0]` vira o papel principal (exibição).
    setUserRoles(userId, roles) {
      if (!Array.isArray(roles) || roles.length === 0) {
        return { error: "Informe ao menos um papel.", status: 400 };
      }
      const invalid = roles.filter((r) => !ROLES.includes(r));
      if (invalid.length) return { error: `Papel inválido: ${invalid.join(", ")}.`, status: 400 };
      const user = data.users.find((u) => u.id === userId);
      if (!user) return { error: "Usuário não encontrado.", status: 404 };
      user.roles = [...new Set(roles)];
      user.role = user.roles[0];
      notify(
        user.id,
        "Perfis de participação atualizados",
        `Seus papéis agora são: ${user.roles.map((r) => ROLE_LABELS[r] || r).join(", ")}.`
      );
      save();
      return { user: publicUser(user), status: 200 };
    },

    createProduct({ name, category, emoji = "🥬", unit, priceBrlCents, priceFaiscas = 1, stock = 10 }) {
      if (!name || !category || !unit || priceBrlCents == null) {
        return { error: "Campos obrigatórios: name, category, unit, priceBrlCents.", status: 400 };
      }
      const prod = {
        id: "p_" + crypto.randomUUID().slice(0, 8),
        name: String(name).trim(),
        category: String(category).trim(),
        emoji,
        unit: String(unit).trim(),
        priceBrlCents: Number(priceBrlCents),
        priceFagulhas: 0,
        priceFaiscas: Number(priceFaiscas),
        stock: Number(stock),
        storage: "ambient",
        isBasket: false,
        available: true,
      };
      data.products.unshift(prod);
      save();
      return { product: prod, status: 201 };
    },

    updateProduct(id, patch) {
      const prod = data.products.find((p) => p.id === id);
      if (!prod) return { error: "Produto não encontrado.", status: 404 };
      if (typeof patch.available === "boolean") prod.available = patch.available;
      if (patch.stock != null) prod.stock = Math.max(0, Number(patch.stock));
      if (patch.priceBrlCents != null) prod.priceBrlCents = Math.max(0, Number(patch.priceBrlCents));
      save();
      return { product: prod, status: 200 };
    },

    depositBrl({ userId, amountCents }) {
      const user = data.users.find((u) => u.id === userId);
      const val = Number(amountCents);
      if (!user) return { error: "Usuário não encontrado.", status: 404 };
      if (!Number.isInteger(val) || val <= 0) return { error: "Valor em centavos inválido.", status: 400 };
      user.brlBalanceCents += val;
      data.ledger.unshift({
        id: "l_" + crypto.randomUUID().slice(0, 8),
        userId,
        type: "in",
        unit: "brl_cents",
        amount: val,
        reason: "Adição via PIX",
        createdAt: new Date().toISOString(),
      });
      notify(userId, "Saldo em Reais atualizado", `Recarga de R$ ${(val / 100).toFixed(2)} confirmada.`);
      save();
      return { user: publicUser(user), status: 200 };
    },

    issueSolidary({ userId, unit, amount, reason, description }) {
      const user = data.users.find((u) => u.id === userId);
      const qty = Number(amount);
      if (!user) return { error: "Usuário não encontrado.", status: 404 };
      if (!["fagulha", "faisca"].includes(unit) || !Number.isInteger(qty) || qty <= 0) {
        return { error: "Unidade ou quantidade inválida.", status: 400 };
      }
      if (unit === "fagulha") user.fagulhas += qty;
      else user.faiscas += qty;
      data.ledger.unshift({
        id: "l_" + crypto.randomUUID().slice(0, 8),
        userId,
        type: "in",
        unit,
        amount: qty,
        reason: reason || "Reconhecimento",
        description: description || reason || "Crédito Cultivo",
        createdAt: new Date().toISOString(),
      });
      notify(userId, "Crédito solidário recebido", `+${qty} ${unit}(s): ${reason || "Cultivo"}.`);
      save();
      return { user: publicUser(user), status: 200 };
    },

    transferSolidary({ fromUserId, toUserId, unit, amount, note }) {
      const from = data.users.find((u) => u.id === fromUserId);
      const to = data.users.find((u) => u.id === toUserId);
      const qty = Number(amount);
      if (!from || !to) return { error: "Remetente ou destinatário não encontrado.", status: 404 };
      if (!["fagulha", "faisca"].includes(unit) || !Number.isInteger(qty) || qty <= 0) {
        return { error: "Unidade ou quantidade inválida.", status: 400 };
      }
      if ((unit === "fagulha" && from.fagulhas < qty) || (unit === "faisca" && from.faiscas < qty)) {
        return { error: "Saldo solidário insuficiente.", status: 400 };
      }
      if (unit === "fagulha") {
        from.fagulhas -= qty;
        to.fagulhas += qty;
      } else {
        from.faiscas -= qty;
        to.faiscas += qty;
      }
      const now = new Date().toISOString();
      data.ledger.unshift(
        { id: "l_" + crypto.randomUUID().slice(0, 8), userId: from.id, type: "out", unit, amount: qty, reason: "Transferência enviada", description: note || to.name, createdAt: now },
        { id: "l_" + crypto.randomUUID().slice(0, 8), userId: to.id, type: "in", unit, amount: qty, reason: "Transferência recebida", description: note || from.name, createdAt: now }
      );
      notify(to.id, "Transferência recebida", `${from.name} enviou ${qty} ${unit}(s).`);
      save();
      return { from: publicUser(from), to: publicUser(to), status: 200 };
    },

    createOrder({ userId, items, payMode = "pix_manual" }) {
      const user = data.users.find((u) => u.id === userId);
      if (!user) return { error: "Cliente não encontrado.", status: 404 };
      if (!Array.isArray(items) || items.length === 0) return { error: "Pedido sem itens.", status: 400 };

      let totalBrlCents = 0;
      let totalFagulhas = 0;
      let totalFaiscas = 0;
      const resolvedItems = [];

      for (const reqItem of items) {
        const prod = data.products.find((p) => p.id === reqItem.productId);
        const qty = Number(reqItem.qty);
        if (!prod || !prod.available || !Number.isInteger(qty) || qty <= 0 || prod.stock < qty) {
          return { error: `Produto indisponível ou sem estoque: ${reqItem.productId}`, status: 400 };
        }
        totalBrlCents += prod.priceBrlCents * qty;
        totalFagulhas += (prod.isBasket ? prod.priceFagulhas : 0) * qty;
        totalFaiscas += (!prod.isBasket ? prod.priceFaiscas : 0) * qty;
        resolvedItems.push({ product: prod, qty });
      }

      if (payMode === "brl_wallet" && user.brlBalanceCents < totalBrlCents) {
        return { error: "Saldo em Reais insuficiente.", status: 400 };
      }
      if (payMode === "fagulha_faisca" && (user.fagulhas < totalFagulhas || user.faiscas < totalFaiscas)) {
        return { error: "Saldo de Fagulha/Faísca insuficiente.", status: 400 };
      }

      for (const { product, qty } of resolvedItems) {
        product.stock -= qty;
      }

      const code = `CLT-${1044 + data.orders.length}`;
      if (payMode === "brl_wallet") {
        user.brlBalanceCents -= totalBrlCents;
        data.ledger.unshift({
          id: "l_" + crypto.randomUUID().slice(0, 8),
          userId: user.id,
          type: "out",
          unit: "brl_cents",
          amount: totalBrlCents,
          reason: "Compra no Cultivo",
          description: `Pedido #${code}`,
          createdAt: new Date().toISOString(),
        });
      } else if (payMode === "fagulha_faisca") {
        user.fagulhas -= totalFagulhas;
        user.faiscas -= totalFaiscas;
      }

      const order = {
        id: "o_" + crypto.randomUUID().slice(0, 8),
        code,
        userId: user.id,
        customerName: user.name,
        neighborhood: user.neighborhood,
        address: user.address,
        items: resolvedItems.map(({ product, qty }) => ({ productId: product.id, name: product.name, qty })),
        totalBrlCents,
        payMode,
        status: "confirmed",
        routeId: null,
        createdAt: new Date().toISOString(),
      };
      data.orders.unshift(order);
      notify(user.id, `Pedido #${code} confirmado`, `Total: R$ ${(totalBrlCents / 100).toFixed(2)}`);
      save();
      return { order, status: 201 };
    },

    updateOrderStatus(orderId, status) {
      const ord = data.orders.find((o) => o.id === orderId);
      if (!ord) return { error: "Pedido não encontrado.", status: 404 };
      ord.status = status;
      notify(ord.userId, `Pedido #${ord.code}`, `Status atualizado para: ${status}`);
      save();
      return { order: ord, status: 200 };
    },

    createCommunityPost({ authorId, category, title, body }) {
      const author = data.users.find((u) => u.id === authorId);
      if (!author) return { error: "Autor não encontrado.", status: 404 };
      if (!title || !body) return { error: "Título e texto são obrigatórios.", status: 400 };
      // Coluna/Projeto Social exige o papel de Colunista entre os papéis do autor
      // (um cliente que também é colunista publica normalmente).
      if (category !== "Agradecimento" && !hasRole(author, "columnist") && !hasRole(author, "admin")) {
        return { error: "Apenas Colunistas ou Admins podem publicar colunas e projetos.", status: 403 };
      }
      const post = {
        id: "post_" + crypto.randomUUID().slice(0, 8),
        authorId: author.id,
        authorName: author.name,
        authorRole: author.role,
        authorRoles: [...(author.roles || [author.role])],
        category: category || "Coluna",
        title: String(title).trim(),
        body: String(body).trim(),
        createdAt: new Date().toISOString(),
        comments: [],
      };
      data.communityPosts.unshift(post);
      save();
      return { post, status: 201 };
    },

    // Marca todas as notificações do usuário como lidas (botão "Marcar lidas")
    markNotificationsRead(userId) {
      const user = data.users.find((u) => u.id === userId);
      if (!user) return { error: "Usuário não encontrado.", status: 404 };
      let changed = 0;
      for (const n of data.notifications) {
        if (n.userId === userId && !n.read) {
          n.read = true;
          changed++;
        }
      }
      if (changed) save();
      return { status: 200, changed };
    },

    addComment({ postId, authorId, body }) {
      const post = data.communityPosts.find((p) => p.id === postId);
      const author = data.users.find((u) => u.id === authorId);
      if (!post || !author) return { error: "Publicação ou autor não encontrado.", status: 404 };
      if (!body || !String(body).trim()) return { error: "Comentário vazio.", status: 400 };
      const comment = {
        id: "c_" + crypto.randomUUID().slice(0, 8),
        authorName: author.name,
        body: String(body).trim(),
        createdAt: new Date().toISOString(),
      };
      post.comments.push(comment);
      if (post.authorId !== author.id) {
        notify(post.authorId, "Novo comentário", `${author.name} comentou em "${post.title}".`);
      }
      save();
      return { comment, status: 201 };
    },
  };
}

module.exports = { createDb, hashPassword, verifyPassword, publicUser, hasRole, normalizeRoles, ROLE_LABELS };
