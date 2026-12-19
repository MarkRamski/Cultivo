const test = require("node:test");
const assert = require("node:assert/strict");
const { createDb } = require("../src/db_pg");
const { createServer } = require("../src/server");

const TEST_DB = process.env.DATABASE_URL || "postgres://cultivo:cultivo_dev_password@localhost:5432/cultivo_test";

async function startTestServer() {
  const db = await createDb({ connectionString: TEST_DB, reset: true });
  const server = createServer(db);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  return { server, baseUrl: `http://127.0.0.1:${port}`, db };
}

const json = { "Content-Type": "application/json" };

async function login(baseUrl, email, password = "cultivo123") {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: json,
    body: JSON.stringify({ email, password }),
  });
  assert.equal(res.status, 200);
  return (await res.json()).token;
}

test("Cultivo API: cadastro, carteira R$ + Fagulha, pedido, RBAC e comunidade", async (t) => {
  const { server, baseUrl, db } = await startTestServer();
  t.after(() => { server.close(); db.close(); });

  // 1. Healthcheck
  const health = await fetch(`${baseUrl}/health`);
  assert.equal(health.status, 200);

  // 2. Cadastro do próprio cliente por e-mail (com senha → devolve token)
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: json,
    body: JSON.stringify({
      name: "Mariana Costa",
      email: "mariana@email.com",
      password: "senha-123",
      neighborhood: "Centro",
      address: "Rua Central, 50",
    }),
  });
  assert.equal(regRes.status, 201);
  const { user: mariana, token: marianaToken } = await regRes.json();
  assert.equal(mariana.role, "customer");
  assert.ok(marianaToken);

  // 3. Recarga em Reais (R$) + Pedido pago com saldo em Reais (dono logado)
  const depRes = await fetch(`${baseUrl}/api/wallet/deposit`, {
    method: "POST",
    headers: { ...json, Authorization: `Bearer ${marianaToken}` },
    body: JSON.stringify({ userId: mariana.id, amountCents: 6000 }),
  });
  assert.equal(depRes.status, 200);

  const ordRes = await fetch(`${baseUrl}/api/orders`, {
    method: "POST",
    headers: { ...json, Authorization: `Bearer ${marianaToken}` },
    body: JSON.stringify({
      userId: mariana.id,
      payMode: "brl_wallet",
      items: [{ productId: "p_cesta", qty: 1 }],
    }),
  });
  assert.equal(ordRes.status, 201);
  const { order } = await ordRes.json();
  assert.equal(order.totalBrlCents, 5500);

  const walRes = await fetch(`${baseUrl}/api/wallet/${mariana.id}`);
  const wallet = await walRes.json();
  assert.equal(wallet.brlBalanceCents, 500);

  // 4. Trava de Colunista e liberação via RBAC
  const blockedPost = await fetch(`${baseUrl}/api/community/posts`, {
    method: "POST",
    headers: { ...json, Authorization: `Bearer ${marianaToken}` },
    body: JSON.stringify({
      authorId: mariana.id,
      category: "Coluna",
      title: "Horta Urbana",
      body: "Texto da coluna",
    }),
  });
  assert.equal(blockedPost.status, 403);

  // Promoção de papel exige admin
  const adminToken = await login(baseUrl, "contato@cultivo.org");
  const promoteRes = await fetch(`${baseUrl}/api/users/${mariana.id}/role`, {
    method: "PATCH",
    headers: { ...json, Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ role: "columnist" }),
  });
  assert.equal(promoteRes.status, 200);

  const allowedPost = await fetch(`${baseUrl}/api/community/posts`, {
    method: "POST",
    headers: { ...json, Authorization: `Bearer ${marianaToken}` },
    body: JSON.stringify({
      authorId: mariana.id,
      category: "Coluna",
      title: "Horta Urbana",
      body: "Texto da coluna",
    }),
  });
  assert.equal(allowedPost.status, 201);
  const { post } = await allowedPost.json();

  // 5. Comentário (Ana logada) e Notificações
  const anaToken = await login(baseUrl, "ana.silva@email.com");
  const commentRes = await fetch(`${baseUrl}/api/community/posts/${post.id}/comments`, {
    method: "POST",
    headers: { ...json, Authorization: `Bearer ${anaToken}` },
    body: JSON.stringify({ authorId: "u_ana", body: "Ótimo texto!" }),
  });
  assert.equal(commentRes.status, 201);

  const notifRes = await fetch(`${baseUrl}/api/notifications/${mariana.id}`);
  const { notifications } = await notifRes.json();
  assert.ok(notifications.length >= 3);
});

test("Autenticação: senha, login, token e perfil", async (t) => {
  const { server, baseUrl, db } = await startTestServer();
  t.after(() => { server.close(); db.close(); });

  // 1. Senha errada não entra
  const bad = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: json,
    body: JSON.stringify({ email: "ana.silva@email.com", password: "senha-errada" }),
  });
  assert.equal(bad.status, 401);

  // 2. Conta demo do seed entra e recebe um token
  const ok = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: json,
    body: JSON.stringify({ email: "ana.silva@email.com", password: "cultivo123" }),
  });
  assert.equal(ok.status, 200);
  const { user, token } = await ok.json();
  assert.equal(user.id, "u_ana");
  assert.equal(user.passwordHash, undefined); // senha nunca sai pela API
  assert.ok(token && token.length >= 32);

  // 3. Token identifica a sessão
  const me = await fetch(`${baseUrl}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
  assert.equal(me.status, 200);
  assert.equal((await me.json()).user.email, "ana.silva@email.com");

  // 4. Token inválido é rejeitado
  const forged = await fetch(`${baseUrl}/api/products`, { headers: { Authorization: "Bearer token-falso" } });
  assert.equal(forged.status, 401);

  // 5. Leituras (GET) continuam abertas para o painel de gestão
  const anon = await fetch(`${baseUrl}/api/products`);
  assert.equal(anon.status, 200);

  // 6. Cadastro com senha devolve usuário + token
  const reg = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: json,
    body: JSON.stringify({ name: "Pessoa Nova", email: "nova.cultivo@email.com", password: "segredo-123" }),
  });
  assert.equal(reg.status, 201);
  const regBody = await reg.json();
  assert.ok(regBody.token);
  assert.equal(regBody.user.passwordHash, undefined);

  // 7. Perfil: o dono da sessão atualiza as notificações
  const patch = await fetch(`${baseUrl}/api/users/${user.id}`, {
    method: "PATCH",
    headers: { ...json, Authorization: `Bearer ${token}` },
    body: JSON.stringify({ notificationsEnabled: false }),
  });
  assert.equal(patch.status, 200);
  assert.equal((await patch.json()).user.notificationsEnabled, false);
});

test("Endurecimento: escrita exige sessão, papel e propriedade", async (t) => {
  const { server, baseUrl, db } = await startTestServer();
  t.after(() => { server.close(); db.close(); });

  const anaToken = await login(baseUrl, "ana.silva@email.com");
  const adminToken = await login(baseUrl, "contato@cultivo.org");

  // 1. Escrita sem token → 401
  const noTokenOrder = await fetch(`${baseUrl}/api/orders`, {
    method: "POST",
    headers: json,
    body: JSON.stringify({ userId: "u_ana", items: [{ productId: "p_cesta", qty: 1 }] }),
  });
  assert.equal(noTokenOrder.status, 401);

  const noTokenRoles = await fetch(`${baseUrl}/api/users/u_ana/roles`, {
    method: "PATCH",
    headers: json,
    body: JSON.stringify({ roles: ["admin"] }),
  });
  assert.equal(noTokenRoles.status, 401);

  // 2. Não-admin tentando mudar papéis → 403
  const notAdmin = await fetch(`${baseUrl}/api/users/u_joao/roles`, {
    method: "PATCH",
    headers: { ...json, Authorization: `Bearer ${anaToken}` },
    body: JSON.stringify({ roles: ["admin"] }),
  });
  assert.equal(notAdmin.status, 403);

  // 3. Não-admin tentando alterar produto → 403
  const prodPatch = await fetch(`${baseUrl}/api/products/p_cesta`, {
    method: "PATCH",
    headers: { ...json, Authorization: `Bearer ${anaToken}` },
    body: JSON.stringify({ available: false }),
  });
  assert.equal(prodPatch.status, 403);

  // 4. Cliente operando na carteira de outra pessoa → 403
  const otherWallet = await fetch(`${baseUrl}/api/wallet/deposit`, {
    method: "POST",
    headers: { ...json, Authorization: `Bearer ${anaToken}` },
    body: JSON.stringify({ userId: "u_joao", amountCents: 10000 }),
  });
  assert.equal(otherWallet.status, 403);

  // 5. Cliente tentando mudar status de pedido → 403 (só admin/entregador)
  const ordersRes = await fetch(`${baseUrl}/api/orders`);
  const { orders } = await ordersRes.json();
  const statusPatch = await fetch(`${baseUrl}/api/orders/${orders[0].id}/status`, {
    method: "PATCH",
    headers: { ...json, Authorization: `Bearer ${anaToken}` },
    body: JSON.stringify({ status: "delivered" }),
  });
  assert.equal(statusPatch.status, 403);

  // 6. Entregador (driver) consegue mudar status
  const driverToken = await login(baseUrl, "carlos.souza@email.com");
  const driverPatch = await fetch(`${baseUrl}/api/orders/${orders[0].id}/status`, {
    method: "PATCH",
    headers: { ...json, Authorization: `Bearer ${driverToken}` },
    body: JSON.stringify({ status: "out_for_delivery" }),
  });
  assert.equal(driverPatch.status, 200);

  // 7. Publicar em nome de outro usuário → 403
  const spoofPost = await fetch(`${baseUrl}/api/community/posts`, {
    method: "POST",
    headers: { ...json, Authorization: `Bearer ${anaToken}` },
    body: JSON.stringify({ authorId: "u_joao", category: "Coluna", title: "Falso", body: "x" }),
  });
  assert.equal(spoofPost.status, 403);

  // 8. Admin consegue operar em nome de terceiros
  const adminIssue = await fetch(`${baseUrl}/api/wallet/issue`, {
    method: "POST",
    headers: { ...json, Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ userId: "u_ana", unit: "faisca", amount: 2, reason: "reconhecimento" }),
  });
  assert.equal(adminIssue.status, 200);
});

test("Papéis múltiplos e notificações", async (t) => {
  const { server, baseUrl, db } = await startTestServer();
  t.after(() => { server.close(); db.close(); });

  const anaToken = await login(baseUrl, "ana.silva@email.com");
  const adminToken = await login(baseUrl, "contato@cultivo.org");

  // 1. Usuário do seed já nasce com vários papéis (colunista + cliente)
  const usersRes = await fetch(`${baseUrl}/api/users`);
  const { users } = await usersRes.json();
  const joao = users.find((u) => u.id === "u_joao");
  assert.deepEqual(joao.roles, ["columnist", "customer"]);
  assert.equal(joao.role, "columnist"); // papel principal continua existindo

  // 2. Colunista publica coluna; cliente puro (Ana) não
  const anaOk = await fetch(`${baseUrl}/api/community/posts`, {
    method: "POST",
    headers: { ...json, Authorization: `Bearer ${anaToken}` },
    body: JSON.stringify({ authorId: "u_ana", category: "Coluna", title: "Bloqueado", body: "x" }),
  });
  assert.equal(anaOk.status, 403);

  // 3. Dando o papel de colunista à Ana, ela publica (roles múltiplos)
  const up = await fetch(`${baseUrl}/api/users/u_ana/roles`, {
    method: "PATCH",
    headers: { ...json, Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ roles: ["customer", "columnist"] }),
  });
  assert.equal(up.status, 200);
  const upUser = (await up.json()).user;
  assert.deepEqual(upUser.roles, ["customer", "columnist"]);
  assert.equal(upUser.role, "customer"); // principal = primeiro da lista
  assert.equal(upUser.passwordHash, undefined);

  const anaPost = await fetch(`${baseUrl}/api/community/posts`, {
    method: "POST",
    headers: { ...json, Authorization: `Bearer ${anaToken}` },
    body: JSON.stringify({ authorId: "u_ana", category: "Coluna", title: "Agora posso", body: "texto" }),
  });
  assert.equal(anaPost.status, 201);

  // 4. Papel inválido é recusado
  const bad = await fetch(`${baseUrl}/api/users/u_ana/roles`, {
    method: "PATCH",
    headers: { ...json, Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ roles: ["superhero"] }),
  });
  assert.equal(bad.status, 400);

  // 5. Notificações: lista, marca todas como lidas e reconta
  const n1 = await fetch(`${baseUrl}/api/notifications/u_ana`);
  const before = (await n1.json()).notifications;
  assert.ok(before.length >= 3);

  const read = await fetch(`${baseUrl}/api/notifications/u_ana/read`, {
    method: "POST",
    headers: { Authorization: `Bearer ${anaToken}` },
  });
  assert.equal(read.status, 200);

  const n2 = await fetch(`${baseUrl}/api/notifications/u_ana`);
  const after = (await n2.json()).notifications;
  assert.equal(after.filter((n) => !n.read).length, 0);

  const readAgain = await fetch(`${baseUrl}/api/notifications/u_ana/read`, {
    method: "POST",
    headers: { Authorization: `Bearer ${anaToken}` },
  });
  assert.equal(readAgain.status, 200);

  // 6. Marcar notificações de outro usuário sem ser admin → 403
  const readOther = await fetch(`${baseUrl}/api/notifications/u_joao/read`, {
    method: "POST",
    headers: { Authorization: `Bearer ${anaToken}` },
  });
  assert.equal(readOther.status, 403);
});
