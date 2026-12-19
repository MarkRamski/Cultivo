const http = require("node:http");
const path = require("node:path");
const fs = require("node:fs");

// Carrega backend/.env (sem dependência externa)
const envPath = path.join(__dirname, "..", ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\n/)) {
    const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) reject(new Error("Payload too large"));
    });
    req.on("end", () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function getCorsOrigin(req) {
  const configured = (process.env.CORS_ORIGIN || "*").trim();
  if (configured !== "*") {
    // lista separada por vírgula (ex.: https://app.cultivo.org,https://painel.cultivo.org)
    const allowed = configured.split(",").map((s) => s.trim()).filter(Boolean);
    const reqOrigin = req && req.headers && req.headers.origin;
    if (reqOrigin && allowed.includes(reqOrigin)) return reqOrigin;
    return allowed[0] || "*";
  }
  return "*";
}

function sendJson(res, status, payload, req) {
  const origin = getCorsOrigin(req);
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
  if (origin !== "*") headers["Vary"] = "Origin";
  res.writeHead(status, headers);
  res.end(JSON.stringify(payload));
}

function createServer(db) {
  // rate-limit simples em memória para login (mitiga brute-force)
  const loginAttempts = new Map(); // ip -> { count, resetAt }
  function checkLoginRate(ip) {
    const now = Date.now();
    const windowMs = 10 * 60 * 1000; // 10 min
    const max = 20;
    const cur = loginAttempts.get(ip);
    if (!cur || now > cur.resetAt) { loginAttempts.set(ip, { count: 1, resetAt: now + windowMs }); return true; }
    cur.count += 1;
    return cur.count <= max;
  }

  return http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") {
      const origin = getCorsOrigin(req);
      const headers = {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      };
      if (origin !== "*") headers["Vary"] = "Origin";
      res.writeHead(204, headers);
      return res.end();
    }

    const url = new URL(req.url, "http://localhost");
    const pathname = url.pathname;

    // Sessão: token Bearer quando enviado. Token presente e inválido → 401.
    let sessionToken = null;
    let sessionUser = null;
    const authHeader = req.headers.authorization;
    if (authHeader) {
      sessionToken = String(authHeader).replace(/^Bearer\s+/i, "").trim();
      sessionUser = await db.resolveToken(sessionToken);
      if (!sessionUser) {
        return sendJson(res, 401, { error: "Sessão inválida ou expirada." }, req);
      }
    }

    // --- Guards de autorização (passo de endurecimento da API) ---
    // Leituras (GET) ficam abertas para o painel de gestão; TODA escrita
    // (POST/PATCH) exige sessão válida + papel/propriedade adequados.
    const sessionRoles = () => sessionUser?.roles || [sessionUser?.role].filter(Boolean);
    const isAdmin = () => sessionRoles().includes("admin");
    const isDriver = () => sessionRoles().includes("driver");

    function needAuth() {
      if (sessionUser) return true;
      sendJson(res, 401, { error: "Faça login para continuar." }, req);
      return false;
    }

    function needAdmin() {
      if (!needAuth()) return false;
      if (isAdmin()) return true;
      sendJson(res, 403, { error: "Apenas administradores podem fazer isso." }, req);
      return false;
    }

    // Dono do recurso ou admin (ex.: depositar, transferir, publicar, comentar)
    function needSelfOrAdmin(userId) {
      if (!needAuth()) return false;
      if (sessionUser.id === userId || isAdmin()) return true;
      sendJson(res, 403, { error: "Você só pode operar na própria conta." }, req);
      return false;
    }

    try {
      if (req.method === "GET" && pathname === "/health") {
        return sendJson(res, 200, { ok: true, service: "cultivo-api" }, req);
      }

      if (req.method === "GET" && pathname === "/") {
        return sendJson(res, 200, {
          ok: true,
          service: "cultivo-api",
          message: "API do Cultivo no ar. Use /health para status ou as rotas /api/* (o app e o painel consomem esta API).",
        }, req);
      }

      // --- Autenticação ---
      if (req.method === "POST" && pathname === "/api/auth/login") {
        const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").toString();
        if (!checkLoginRate(ip)) {
          return sendJson(res, 429, { error: "Muitas tentativas de login. Aguarde alguns minutos e tente de novo." }, req);
        }
        const body = await readJsonBody(req);
        const result = await db.login(body);
        return sendJson(
          res,
          result.status,
          result.error ? { error: result.error } : { user: result.user, token: result.token },
          req
        );
      }

      if (req.method === "POST" && pathname === "/api/auth/logout") {
        await db.logout(sessionToken);
        return sendJson(res, 200, { ok: true }, req);
      }

      if (req.method === "GET" && pathname === "/api/auth/me") {
        if (!sessionUser) return sendJson(res, 401, { error: "Não autenticado." }, req);
        return sendJson(res, 200, { user: db.publicUser(sessionUser, req) });
      }

      if (req.method === "GET" && pathname === "/api/users") {
        return sendJson(res, 200, { users: await db.listUsers() });
      }

      if (req.method === "GET" && pathname === "/api/routes") {
        return sendJson(res, 200, { routes: await db.listRoutes() });
      }
      if (req.method === "POST" && pathname === "/api/routes") {
        if (!needAdmin()) return;
        const body = await readJsonBody(req);
        const result = await db.createRoute(body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { route: result.route }, req);
      }
      const routeMatch = pathname.match(/^\/api\/routes\/([^/]+)$/);
      if (req.method === "PATCH" && routeMatch) {
        if (!needAdmin()) return;
        const body = await readJsonBody(req);
        const result = await db.updateRoute(routeMatch[1], body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { route: result.route }, req);
      }

      if (req.method === "POST" && pathname === "/api/auth/register") {
        const body = await readJsonBody(req);
        const result = await db.registerUser(body);
        return sendJson(
          res,
          result.status,
          result.error ? { error: result.error } : { user: result.user, token: result.token }
        , req);
      }

      const roleMatch = pathname.match(/^\/api\/users\/([^/]+)\/role$/);
      if (req.method === "PATCH" && roleMatch) {
        if (!needAdmin()) return;
        const body = await readJsonBody(req);
        const result = await db.setUserRole(roleMatch[1], body.role);
        return sendJson(res, result.status, result.error ? { error: result.error } : { user: result.user }, req);
      }

      // Papéis múltiplos: PATCH /api/users/:id/roles { roles: ["columnist","customer"] }
      const rolesMatch = pathname.match(/^\/api\/users\/([^/]+)\/roles$/);
      if (req.method === "PATCH" && rolesMatch) {
        if (!needAdmin()) return;
        const body = await readJsonBody(req);
        const result = await db.setUserRoles(rolesMatch[1], body.roles);
        return sendJson(res, result.status, result.error ? { error: result.error } : { user: result.user }, req);
      }

      // Perfil do usuário (nome, bairro, endereço, preferência de notificações)
      const profileMatch = pathname.match(/^\/api\/users\/([^/]+)$/);
      if (req.method === "PATCH" && profileMatch) {
        if (!needSelfOrAdmin(profileMatch[1])) return;
        const body = await readJsonBody(req);
        const result = await db.updateProfile(profileMatch[1], body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { user: result.user }, req);
      }

      if (req.method === "GET" && pathname === "/api/products") {
        return sendJson(res, 200, { products: await db.listProducts() });
      }

      if (req.method === "POST" && pathname === "/api/products") {
        if (!needAdmin()) return;
        const body = await readJsonBody(req);
        const result = await db.createProduct(body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { product: result.product }, req);
      }

      const prodMatch = pathname.match(/^\/api\/products\/([^/]+)$/);
      if (req.method === "PATCH" && prodMatch) {
        if (!needAdmin()) return;
        const body = await readJsonBody(req);
        const result = await db.updateProduct(prodMatch[1], body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { product: result.product }, req);
      }

      const walletMatch = pathname.match(/^\/api\/wallet\/([^/]+)$/);
      if (req.method === "GET" && walletMatch) {
        const result = await db.getWallet(walletMatch[1]);
        if (result.error) return sendJson(res, result.status, { error: result.error }, req);
        return sendJson(res, 200, { brlBalanceCents: result.brlBalanceCents, fagulhas: result.fagulhas, faiscas: result.faiscas, ledger: result.ledger }, req);
      }

      if (req.method === "POST" && pathname === "/api/wallet/deposit") {
        if (!needAuth()) return;
        const body = await readJsonBody(req);
        if (!needSelfOrAdmin(body.userId)) return;
        const result = await db.depositBrl(body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { user: result.user }, req);
      }

      if (req.method === "POST" && pathname === "/api/wallet/issue") {
        if (!needAdmin()) return;
        const body = await readJsonBody(req);
        const result = await db.issueSolidary(body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { user: result.user }, req);
      }

      if (req.method === "POST" && pathname === "/api/wallet/transfer") {
        if (!needAuth()) return;
        const body = await readJsonBody(req);
        if (!needSelfOrAdmin(body.fromUserId)) return;
        const result = await db.transferSolidary(body);
        return sendJson(res, result.status, result.error ? { error: result.error } : result, req);
      }

      if (req.method === "GET" && pathname === "/api/orders") {
        return sendJson(res, 200, { orders: await db.listOrders() });
      }

      if (req.method === "POST" && pathname === "/api/orders") {
        if (!needAuth()) return;
        const body = await readJsonBody(req);
        if (!needSelfOrAdmin(body.userId)) return;
        const result = await db.createOrder(body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { order: result.order }, req);
      }

      const ordMatch = pathname.match(/^\/api\/orders\/([^/]+)\/status$/);
      if (req.method === "PATCH" && ordMatch) {
        if (!needAuth()) return;
        if (!isAdmin() && !isDriver()) {
          return sendJson(res, 403, { error: "Apenas administradores ou entregadores podem alterar status." }, req);
        }
        const body = await readJsonBody(req);
        const result = await db.updateOrderStatus(ordMatch[1], body.status);
        return sendJson(res, result.status, result.error ? { error: result.error } : { order: result.order }, req);
      }

      if (req.method === "GET" && pathname === "/api/community/posts") {
        return sendJson(res, 200, { posts: await db.listCommunityPosts() });
      }

      if (req.method === "POST" && pathname === "/api/community/posts") {
        if (!needAuth()) return;
        const body = await readJsonBody(req);
        if (!needSelfOrAdmin(body.authorId)) return;
        const result = await db.createCommunityPost(body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { post: result.post }, req);
      }

      const commentMatch = pathname.match(/^\/api\/community\/posts\/([^/]+)\/comments$/);
      if (req.method === "POST" && commentMatch) {
        if (!needAuth()) return;
        const body = await readJsonBody(req);
        if (!needSelfOrAdmin(body.authorId)) return;
        const result = await db.addComment({ postId: commentMatch[1], ...body });
        return sendJson(res, result.status, result.error ? { error: result.error } : { comment: result.comment }, req);
      }

      const notifMatch = pathname.match(/^\/api\/notifications\/([^/]+)$/);
      if (req.method === "GET" && notifMatch) {
        const notifications = await db.listNotifications(notifMatch[1]);
        return sendJson(res, 200, { notifications }, req);
      }

      // Marca todas as notificações do usuário como lidas
      const notifReadMatch = pathname.match(/^\/api\/notifications\/([^/]+)\/read$/);
      if (req.method === "POST" && notifReadMatch) {
        if (!needSelfOrAdmin(notifReadMatch[1])) return;
        const result = await db.markNotificationsRead(notifReadMatch[1]);
        return sendJson(res, result.status, result.error ? { error: result.error } : { ok: true }, req);
      }

      return sendJson(res, 404, { error: "Rota não encontrada." }, req);
    } catch (err) {
      return sendJson(res, 400, { error: err.message || "Erro na requisição." }, req);
    }
  });
}

if (require.main === module) {
  (async () => {
    const port = Number(process.env.PORT || 3001);
    const { createDb: createPgDb } = require("./db_pg");
    const connectionString = process.env.DATABASE_URL || "postgres://cultivo:cultivo_dev_password@localhost:5432/cultivo";
    const db = await createPgDb({ connectionString });
    const server = createServer(db);
    server.listen(port, () => {
      console.log(`Cultivo API (PostgreSQL) rodando em http://localhost:${port}`);
    });
  })().catch((err) => {
    console.error("Falha ao iniciar a API:", err);
    process.exit(1);
  });
}

module.exports = { createServer };
