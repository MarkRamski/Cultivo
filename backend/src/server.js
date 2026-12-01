const http = require("node:http");
const path = require("node:path");
const { createDb } = require("./db");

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

function sendJson(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  res.end(JSON.stringify(payload));
}

function createServer(db) {
  return http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      });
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
      sessionUser = db.resolveToken(sessionToken);
      if (!sessionUser) {
        return sendJson(res, 401, { error: "Sessão inválida ou expirada." });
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
      sendJson(res, 401, { error: "Faça login para continuar." });
      return false;
    }

    function needAdmin() {
      if (!needAuth()) return false;
      if (isAdmin()) return true;
      sendJson(res, 403, { error: "Apenas administradores podem fazer isso." });
      return false;
    }

    // Dono do recurso ou admin (ex.: depositar, transferir, publicar, comentar)
    function needSelfOrAdmin(userId) {
      if (!needAuth()) return false;
      if (sessionUser.id === userId || isAdmin()) return true;
      sendJson(res, 403, { error: "Você só pode operar na própria conta." });
      return false;
    }

    try {
      if (req.method === "GET" && pathname === "/health") {
        return sendJson(res, 200, { ok: true, service: "cultivo-api" });
      }

      // --- Autenticação ---
      if (req.method === "POST" && pathname === "/api/auth/login") {
        const body = await readJsonBody(req);
        const result = db.login(body);
        return sendJson(
          res,
          result.status,
          result.error ? { error: result.error } : { user: result.user, token: result.token }
        );
      }

      if (req.method === "POST" && pathname === "/api/auth/logout") {
        db.logout(sessionToken);
        return sendJson(res, 200, { ok: true });
      }

      if (req.method === "GET" && pathname === "/api/auth/me") {
        if (!sessionUser) return sendJson(res, 401, { error: "Não autenticado." });
        return sendJson(res, 200, { user: db.publicUser(sessionUser) });
      }

      if (req.method === "GET" && pathname === "/api/users") {
        return sendJson(res, 200, { users: db.getState().users.map(db.publicUser) });
      }

      if (req.method === "POST" && pathname === "/api/auth/register") {
        const body = await readJsonBody(req);
        const result = db.registerUser(body);
        return sendJson(
          res,
          result.status,
          result.error ? { error: result.error } : { user: result.user, token: result.token }
        );
      }

      const roleMatch = pathname.match(/^\/api\/users\/([^/]+)\/role$/);
      if (req.method === "PATCH" && roleMatch) {
        if (!needAdmin()) return;
        const body = await readJsonBody(req);
        const result = db.setUserRole(roleMatch[1], body.role);
        return sendJson(res, result.status, result.error ? { error: result.error } : { user: result.user });
      }

      // Papéis múltiplos: PATCH /api/users/:id/roles { roles: ["columnist","customer"] }
      const rolesMatch = pathname.match(/^\/api\/users\/([^/]+)\/roles$/);
      if (req.method === "PATCH" && rolesMatch) {
        if (!needAdmin()) return;
        const body = await readJsonBody(req);
        const result = db.setUserRoles(rolesMatch[1], body.roles);
        return sendJson(res, result.status, result.error ? { error: result.error } : { user: result.user });
      }

      // Perfil do usuário (nome, bairro, endereço, preferência de notificações)
      const profileMatch = pathname.match(/^\/api\/users\/([^/]+)$/);
      if (req.method === "PATCH" && profileMatch) {
        if (!needSelfOrAdmin(profileMatch[1])) return;
        const body = await readJsonBody(req);
        const result = db.updateProfile(profileMatch[1], body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { user: result.user });
      }

      if (req.method === "GET" && pathname === "/api/products") {
        return sendJson(res, 200, { products: db.getState().products });
      }

      if (req.method === "POST" && pathname === "/api/products") {
        if (!needAdmin()) return;
        const body = await readJsonBody(req);
        const result = db.createProduct(body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { product: result.product });
      }

      const prodMatch = pathname.match(/^\/api\/products\/([^/]+)$/);
      if (req.method === "PATCH" && prodMatch) {
        if (!needAdmin()) return;
        const body = await readJsonBody(req);
        const result = db.updateProduct(prodMatch[1], body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { product: result.product });
      }

      const walletMatch = pathname.match(/^\/api\/wallet\/([^/]+)$/);
      if (req.method === "GET" && walletMatch) {
        const user = db.getState().users.find((u) => u.id === walletMatch[1]);
        if (!user) return sendJson(res, 404, { error: "Usuário não encontrado." });
        const ledger = db.getState().ledger.filter((l) => l.userId === user.id);
        return sendJson(res, 200, {
          brlBalanceCents: user.brlBalanceCents,
          fagulhas: user.fagulhas,
          faiscas: user.faiscas,
          ledger,
        });
      }

      if (req.method === "POST" && pathname === "/api/wallet/deposit") {
        if (!needAuth()) return;
        const body = await readJsonBody(req);
        if (!needSelfOrAdmin(body.userId)) return;
        const result = db.depositBrl(body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { user: result.user });
      }

      if (req.method === "POST" && pathname === "/api/wallet/issue") {
        if (!needAdmin()) return;
        const body = await readJsonBody(req);
        const result = db.issueSolidary(body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { user: result.user });
      }

      if (req.method === "POST" && pathname === "/api/wallet/transfer") {
        if (!needAuth()) return;
        const body = await readJsonBody(req);
        if (!needSelfOrAdmin(body.fromUserId)) return;
        const result = db.transferSolidary(body);
        return sendJson(res, result.status, result.error ? { error: result.error } : result);
      }

      if (req.method === "GET" && pathname === "/api/orders") {
        return sendJson(res, 200, { orders: db.getState().orders });
      }

      if (req.method === "POST" && pathname === "/api/orders") {
        if (!needAuth()) return;
        const body = await readJsonBody(req);
        if (!needSelfOrAdmin(body.userId)) return;
        const result = db.createOrder(body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { order: result.order });
      }

      const ordMatch = pathname.match(/^\/api\/orders\/([^/]+)\/status$/);
      if (req.method === "PATCH" && ordMatch) {
        if (!needAuth()) return;
        if (!isAdmin() && !isDriver()) {
          return sendJson(res, 403, { error: "Apenas administradores ou entregadores podem alterar status." });
        }
        const body = await readJsonBody(req);
        const result = db.updateOrderStatus(ordMatch[1], body.status);
        return sendJson(res, result.status, result.error ? { error: result.error } : { order: result.order });
      }

      if (req.method === "GET" && pathname === "/api/community/posts") {
        return sendJson(res, 200, { posts: db.getState().communityPosts });
      }

      if (req.method === "POST" && pathname === "/api/community/posts") {
        if (!needAuth()) return;
        const body = await readJsonBody(req);
        if (!needSelfOrAdmin(body.authorId)) return;
        const result = db.createCommunityPost(body);
        return sendJson(res, result.status, result.error ? { error: result.error } : { post: result.post });
      }

      const commentMatch = pathname.match(/^\/api\/community\/posts\/([^/]+)\/comments$/);
      if (req.method === "POST" && commentMatch) {
        if (!needAuth()) return;
        const body = await readJsonBody(req);
        if (!needSelfOrAdmin(body.authorId)) return;
        const result = db.addComment({ postId: commentMatch[1], ...body });
        return sendJson(res, result.status, result.error ? { error: result.error } : { comment: result.comment });
      }

      const notifMatch = pathname.match(/^\/api\/notifications\/([^/]+)$/);
      if (req.method === "GET" && notifMatch) {
        const notifications = db.getState().notifications.filter((n) => n.userId === notifMatch[1]);
        return sendJson(res, 200, { notifications });
      }

      // Marca todas as notificações do usuário como lidas
      const notifReadMatch = pathname.match(/^\/api\/notifications\/([^/]+)\/read$/);
      if (req.method === "POST" && notifReadMatch) {
        if (!needSelfOrAdmin(notifReadMatch[1])) return;
        const result = db.markNotificationsRead(notifReadMatch[1]);
        return sendJson(res, result.status, result.error ? { error: result.error } : { ok: true });
      }

      return sendJson(res, 404, { error: "Rota não encontrada." });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || "Erro na requisição." });
    }
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3001);
  const db = createDb({ persistPath: path.join(__dirname, "..", "data", "runtime-db.json") });
  const server = createServer(db);
  server.listen(port, () => {
    console.log(`Cultivo API rodando em http://localhost:${port}`);
  });
}

module.exports = { createServer };
