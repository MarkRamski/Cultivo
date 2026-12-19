const crypto = require("node:crypto");
const { Pool } = require("pg");

const ROLES = ["customer", "columnist", "driver", "admin"];
const ROLE_LABELS = { customer: "Cliente", columnist: "Colunista", driver: "Entregador", admin: "Administrador" };
const DEMO_PASSWORD = "cultivo123";
const SCRYPT_KEYLEN = 64;
const SESSION_TTL_DAYS = 7;

function normalizeRoles(user) {
  if (!user) return [];
  if (typeof user.roles === "string") { try { user.roles = JSON.parse(user.roles); } catch { user.roles = null; } }
  if (!Array.isArray(user.roles) || user.roles.length === 0) user.roles = user.role ? [user.role] : ["customer"];
  if (user.role && !user.roles.includes(user.role)) user.roles.unshift(user.role);
  if (!user.role) user.role = user.roles[0];
  return user.roles;
}
function hasRole(user, role) {
  if (!user) return false;
  const roles = Array.isArray(user.roles) && user.roles.length ? user.roles : [user.role];
  return roles.includes(role);
}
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
function publicUser(row) {
  if (!row) return row;
  const u = { ...row };
  delete u.password_hash; delete u.passwordHash;
  // normalize field names from DB
  if (u.full_name && !u.name) { u.name = u.full_name; delete u.full_name; }
  if (u.brl_balance_cents !== undefined) { u.brlBalanceCents = u.brl_balance_cents; delete u.brl_balance_cents; }
  if (u.notifications_enabled !== undefined) { u.notificationsEnabled = u.notifications_enabled; delete u.notifications_enabled; }
  if (u.created_at !== undefined) { u.createdAt = u.created_at; delete u.created_at; }
  normalizeRoles(u);
  return u;
}
function mapUser(row) { // keeps passwordHash for auth
  if (!row) return row;
  const u = publicUser(row);
  u.passwordHash = row.password_hash || row.passwordHash;
  return u;
}
function mapProduct(r) {
  if (!r) return r;
  return { id: r.id, name: r.name, category: r.category, emoji: r.emoji, unit: r.unit, description: r.description, priceBrlCents: r.price_brl_cents, priceFagulhas: r.price_fagulhas, priceFaiscas: r.price_faiscas, stock: r.stock, storage: r.storage, isBasket: r.is_basket, available: r.available };
}
function mapOrder(r, items) {
  return { id: r.id, code: r.code, userId: r.user_id, customerName: r.customer_name, neighborhood: r.neighborhood, address: r.address, items: items || [], totalBrlCents: r.total_brl_cents, payMode: r.pay_mode, status: r.status, routeId: r.route_id, createdAt: r.created_at };
}
function mapPost(r, comments) {
  return { id: r.id, authorId: r.author_id, authorName: r.author_name, authorRole: r.author_role, authorRoles: r.author_roles || [r.author_role], category: r.category, title: r.title, body: r.body, createdAt: r.created_at, comments: comments || [] };
}
function mapNotif(r) {
  return { id: r.id, userId: r.user_id, title: r.title, body: r.body, read: r.read, createdAt: r.created_at };
}
function mapLedger(r) {
  return { id: r.id, userId: r.user_id, type: r.type, unit: r.unit, amount: r.amount, reason: r.reason, description: r.description, createdAt: r.created_at };
}
async function createDb({ connectionString, reset = false } = {}) {
  const pool = new Pool({ connectionString: connectionString || process.env.DATABASE_URL });
  // sanity check
  await pool.query("SELECT 1");

  async function q(text, params) { return pool.query(text, params); }
  async function one(text, params) { const r = await q(text, params); return r.rows[0] || null; }
  async function many(text, params) { const r = await q(text, params); return r.rows; }

  async function getUserById(id) { return one("SELECT * FROM app_users WHERE id=$1", [id]); }
  async function getUserByEmail(email) { return one("SELECT * FROM app_users WHERE lower(email)=lower($1)", [email]); }

  async function notify(userId, title, body) {
    const u = await getUserById(userId);
    if (!u || !u.notifications_enabled) return;
    await q(
      `INSERT INTO app_notifications(id,user_id,title,body,read,created_at) VALUES($1,$2,$3,$4,false,NOW())`,
      ["n_" + crypto.randomUUID().slice(0, 8), userId, title, body || ""]
    );
  }

  // --- seed (idempotente) ---
  async function seedIfEmpty({ force = false } = {}) {
    const { rows } = await q("SELECT COUNT(*)::int AS c FROM app_users");
    if (rows[0].c > 0 && !force) return;
    // Em produção real, defina SEED_DEMO=false para não criar contas demo.
    if (!force && String(process.env.SEED_DEMO || "true").toLowerCase() === "false") return;
    if (force) {
      await q("DELETE FROM app_comments");
      await q("DELETE FROM app_posts");
      await q("DELETE FROM app_notifications");
      await q("DELETE FROM app_order_items");
      await q("DELETE FROM app_orders");
      await q("DELETE FROM app_ledger");
      await q("DELETE FROM app_sessions");
      await q("DELETE FROM app_routes");
      await q("DELETE FROM app_products");
      await q("DELETE FROM app_users");
    }
    const demoHash = hashPassword(DEMO_PASSWORD, "cultivo-demo-salt");
    const MIN = 60 * 1000, HOUR = 60 * MIN, DAY = 24 * HOUR;
    const ago = (ms) => new Date(Date.now() - ms).toISOString();
    const users = [
      { id: "u_ana", name: "Ana Silva", handle: "@anasilva", email: "ana.silva@email.com", role: "customer", roles: ["customer"], notifications_enabled: true, neighborhood: "Centro", address: "Rua das Palmeiras, 142 - Centro", brl_balance_cents: 8500, fagulhas: 1, faiscas: 18 },
      { id: "u_joao", name: "João Pereira", handle: "@joaop", email: "joao.pereira@email.com", role: "columnist", roles: ["columnist", "customer"], notifications_enabled: true, neighborhood: "Jardim América", address: "Av. Brasil, 890 - Jardim América", brl_balance_cents: 12000, fagulhas: 2, faiscas: 12 },
      { id: "u_maria", name: "Maria Oliveira", handle: "@mariaoli", email: "maria.oli@email.com", role: "columnist", roles: ["columnist", "customer"], notifications_enabled: true, neighborhood: "Vila Nova", address: "Rua Ipê Amarelo, 45 - Vila Nova", brl_balance_cents: 4250, fagulhas: 0, faiscas: 25 },
      { id: "u_carlos", name: "Carlos Souza", handle: "@carloss", email: "carlos.souza@email.com", role: "driver", roles: ["driver", "customer"], notifications_enabled: true, neighborhood: "Bela Vista", address: "Rua do Sol, 77 - Bela Vista", brl_balance_cents: 0, fagulhas: 0, faiscas: 5 },
      { id: "u_admin", name: "Gestão Cultivo", handle: "@cultivo", email: "contato@cultivo.org", role: "admin", roles: ["admin"], notifications_enabled: true, neighborhood: "Centro", address: "Sede do Projeto Cultivo", brl_balance_cents: 0, fagulhas: 0, faiscas: 0 },
    ];
    for (const u of users) {
      await q(`INSERT INTO app_users(id,name,handle,email,password_hash,role,roles,notifications_enabled,neighborhood,address,brl_balance_cents,fagulhas,faiscas)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT (id) DO NOTHING`,
        [u.id,u.name,u.handle,u.email,demoHash,u.role,u.roles,u.notifications_enabled,u.neighborhood,u.address,u.brl_balance_cents,u.fagulhas,u.faiscas]);
    }
    const products = [
      { id:"p_cesta", name:"Cesta Agroecológica (10 itens)", category:"Cestas", emoji:"🧺", unit:"1 cesta com 10 itens", description:"Colheita da semana: 10 itens variados (hortaliças, frutas e leguminosas) direto das famílias agricultoras do entorno.", price_brl_cents:5500, price_fagulhas:1, price_faiscas:20, stock:18, storage:"ambient", is_basket:true, available:true },
      { id:"p1", name:"Alface Crespa", category:"Hortaliças", emoji:"🥬", unit:"unidade", description:"Folhas frescas colhidas na manhã da entrega.", price_brl_cents:450, price_fagulhas:0, price_faiscas:1, stock:30, storage:"ambient", is_basket:false, available:true },
      { id:"p2", name:"Tomate Italiano", category:"Hortaliças", emoji:"🍅", unit:"kg", description:"Tomate firme, ideal para molho e salada.", price_brl_cents:890, price_fagulhas:0, price_faiscas:2, stock:22, storage:"ambient", is_basket:false, available:true },
      { id:"p3", name:"Cenoura Orgânica", category:"Leguminosas", emoji:"🥕", unit:"kg", description:"Doce e crocante, sem agrotóxico.", price_brl_cents:620, price_fagulhas:0, price_faiscas:2, stock:18, storage:"ambient", is_basket:false, available:true },
      { id:"p4", name:"Banana Prata", category:"Frutas", emoji:"🍌", unit:"dúzia", description:"Madura no ponto certo.", price_brl_cents:780, price_fagulhas:0, price_faiscas:2, stock:12, storage:"ambient", is_basket:false, available:true },
      { id:"p5", name:"Mandioca", category:"Leguminosas", emoji:"🥔", unit:"kg", description:"Descascada e embalada no dia.", price_brl_cents:550, price_fagulhas:0, price_faiscas:1, stock:15, storage:"ambient", is_basket:false, available:true },
      { id:"p6", name:"Mamão Formosa", category:"Frutas", emoji:"🥭", unit:"unidade", description:"Doce, colhido maduro na árvore.", price_brl_cents:650, price_fagulhas:0, price_faiscas:2, stock:10, storage:"ambient", is_basket:false, available:true },
      { id:"p7", name:"Rúcula", category:"Hortaliças", emoji:"🌿", unit:"maço", description:"Maço fresco e aromático.", price_brl_cents:420, price_fagulhas:0, price_faiscas:1, stock:20, storage:"ambient", is_basket:false, available:true },
      { id:"p8", name:"Limão Taiti", category:"Frutas", emoji:"🍋", unit:"kg", description:"Suculento, ótimo para sucos.", price_brl_cents:520, price_fagulhas:0, price_faiscas:1, stock:25, storage:"ambient", is_basket:false, available:true },
      { id:"p9", name:"Abóbora Cabotiá", category:"Leguminosas", emoji:"🎃", unit:"kg", description:"Carne firme, ideal para assar.", price_brl_cents:480, price_fagulhas:0, price_faiscas:1, stock:9, storage:"ambient", is_basket:false, available:false },
      { id:"p10", name:"Couve Manteiga", category:"Hortaliças", emoji:"🥬", unit:"maço", description:"Folhas grandes, colheita do dia.", price_brl_cents:380, price_fagulhas:0, price_faiscas:1, stock:28, storage:"ambient", is_basket:false, available:true },
    ];
    for (const p of products) {
      await q(`INSERT INTO app_products(id,name,category,emoji,unit,description,price_brl_cents,price_fagulhas,price_faiscas,stock,storage,is_basket,available)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) ON CONFLICT (id) DO NOTHING`,
        [p.id,p.name,p.category,p.emoji,p.unit,p.description,p.price_brl_cents,p.price_fagulhas,p.price_faiscas,p.stock,p.storage,p.is_basket,p.available]);
    }
    const ledger = [
      { id:"l1", user_id:"u_ana", type:"in", unit:"brl_cents", amount:10000, reason:"Adição via PIX", description:"Saldo em conta Cultivo", created_at: ago(3*DAY) },
      { id:"l2", user_id:"u_ana", type:"out", unit:"brl_cents", amount:1500, reason:"Compra no Cultivo", description:"Pedido #CLT-1041", created_at: ago(2*DAY) },
      { id:"l3", user_id:"u_ana", type:"in", unit:"fagulha", amount:1, reason:"Cesta agroecológica", description:"Reconhecimento pela produção", created_at: ago(10*DAY) },
      { id:"l4", user_id:"u_ana", type:"in", unit:"faisca", amount:18, reason:"Doações recebidas", description:"Agradecimentos da comunidade", created_at: ago(12*HOUR) },
    ];
    for (const l of ledger) {
      await q(`INSERT INTO app_ledger(id,user_id,type,unit,amount,reason,description,created_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING`,
        [l.id,l.user_id,l.type,l.unit,l.amount,l.reason,l.description,l.created_at]);
    }
    const orders = [
      { id:"o_1045", code:"CLT-1045", user_id:"u_ana", customer_name:"Ana Silva", neighborhood:"Centro", address:"Rua das Palmeiras, 142 - Centro", total_brl_cents:5500, pay_mode:"brl_wallet", status:"out_for_delivery", route_id:null, created_at: ago(35*MIN), items:[{product_id:"p_cesta",name:"Cesta Agroecológica (10 itens)",qty:1}] },
      { id:"o_1044", code:"CLT-1044", user_id:"u_joao", customer_name:"João Pereira", neighborhood:"Jardim América", address:"Av. Brasil, 890 - Jardim América", total_brl_cents:3830, pay_mode:"pix_manual", status:"preparing", route_id:null, created_at: ago(2*HOUR), items:[{product_id:"p1",name:"Alface Crespa",qty:2},{product_id:"p2",name:"Tomate Italiano",qty:1}] },
      { id:"o_1043", code:"CLT-1043", user_id:"u_maria", customer_name:"Maria Oliveira", neighborhood:"Vila Nova", address:"Rua Ipê Amarelo, 45 - Vila Nova", total_brl_cents:5500, pay_mode:"pix_manual", status:"confirmed", route_id:null, created_at: ago(1*DAY), items:[{product_id:"p_cesta",name:"Cesta Agroecológica (10 itens)",qty:1}] },
      { id:"o_1042", code:"CLT-1042", user_id:"u_carlos", customer_name:"Carlos Souza", neighborhood:"Bela Vista", address:"Rua do Sol, 77 - Bela Vista", total_brl_cents:2320, pay_mode:"pix_manual", status:"preparing", route_id:null, created_at: ago(2*DAY), items:[{product_id:"p3",name:"Cenoura Orgânica",qty:2},{product_id:"p6",name:"Mamão Formosa",qty:1}] },
      { id:"o_1041", code:"CLT-1041", user_id:"u_ana", customer_name:"Ana Silva", neighborhood:"Centro", address:"Rua das Palmeiras, 142 - Centro", total_brl_cents:1500, pay_mode:"brl_wallet", status:"delivered", route_id:null, created_at: ago(7*DAY), items:[{product_id:"p5",name:"Mandioca",qty:1},{product_id:"p1",name:"Alface Crespa",qty:1}] },
    ];
    for (const o of orders) {
      await q(`INSERT INTO app_orders(id,code,user_id,customer_name,neighborhood,address,total_brl_cents,pay_mode,status,route_id,created_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (id) DO NOTHING`,
        [o.id,o.code,o.user_id,o.customer_name,o.neighborhood,o.address,o.total_brl_cents,o.pay_mode,o.status,o.route_id,o.created_at]);
      for (const it of o.items) {
        await q(`INSERT INTO app_order_items(order_id,product_id,name,qty) VALUES($1,$2,$3,$4)`, [o.id,it.product_id,it.name,it.qty]);
      }
    }
    await q(`INSERT INTO app_routes(id,title,driver,status,stop_order_ids) VALUES($1,$2,$3,$4,$5) ON CONFLICT (id) DO NOTHING`,
      ["r_1","Rota Sexta — Manhã (Entregador Lucas)","Lucas Mendes","planned",["o_1041","o_1042","o_1045"]]);

    const posts = [
      { id:"post_1", author_id:"u_joao", author_name:"João Pereira", author_role:"columnist", author_roles:["columnist","customer"], category:"Coluna", title:"Por que apoiar a agroecologia local?", body:"Comprar de quem planta perto fortalece a economia da nossa cidade, reduz transporte e garante alimento fresco na mesa. O Cultivo nasceu para aproximar quem produz de quem consome.", created_at: ago(2*DAY) },
      { id:"post_2", author_id:"u_maria", author_name:"Maria Oliveira", author_role:"columnist", author_roles:["columnist","customer"], category:"Projeto Social", title:"Mutirão de hortas comunitárias — sábado", body:"Vamos revitalizar a horta do bairro Vila Nova neste sábado às 8h. Precisamos de voluntários, ferramentas e mudas. Quem puder colaborar, confirme aqui nos comentários!", created_at: ago(5*HOUR) },
      { id:"post_3", author_id:"u_ana", author_name:"Ana Silva", author_role:"customer", author_roles:["customer"], category:"Agradecimento", title:"Obrigada pela cesta da semana!", body:"Os alimentos chegaram fresquinhos e a entrega foi super rápida. Deixando meu agradecimento às famílias agricultoras. 💚", created_at: ago(50*MIN) },
    ];
    for (const p of posts) {
      await q(`INSERT INTO app_posts(id,author_id,author_name,author_role,author_roles,category,title,body,created_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
        [p.id,p.author_id,p.author_name,p.author_role,p.author_roles,p.category,p.title,p.body,p.created_at]);
    }
    const comments = [
      { id:"c1", post_id:"post_2", author_name:"Carlos Souza", body:"Estarei lá! Posso levar enxadas.", created_at: ago(3*HOUR) },
      { id:"c2", post_id:"post_2", author_name:"Ana Silva", body:"Que iniciativa linda, vou participar.", created_at: ago(2*HOUR) },
    ];
    for (const c of comments) {
      await q(`INSERT INTO app_comments(id,post_id,author_name,body,created_at) VALUES($1,$2,$3,$4,$5) ON CONFLICT (id) DO NOTHING`,
        [c.id,c.post_id,c.author_name,c.body,c.created_at]);
    }
    const notifs = [
      { id:"n1", user_id:"u_ana", title:"Pedido #CLT-1045 saiu para entrega", body:"Seu pedido está a caminho. Acompanhe em Pedidos.", read:false, created_at: ago(20*MIN) },
      { id:"n2", user_id:"u_ana", title:"Crédito de Faíscas recebido", body:"+18 Faíscas em agradecimento pela sua participação.", read:false, created_at: ago(12*HOUR) },
      { id:"n3", user_id:"u_ana", title:"Ciclo semanal aberto", body:"A colheita desta semana já está disponível no Mercado.", read:true, created_at: ago(2*DAY) },
      { id:"n4", user_id:"u_joao", title:"Novo comentário na sua publicação", body:"Carlos Souza comentou em \"Mutirão de hortas comunitárias\".", read:false, created_at: ago(3*HOUR) },
    ];
    for (const n of notifs) {
      await q(`INSERT INTO app_notifications(id,user_id,title,body,read,created_at) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING`,
        [n.id,n.user_id,n.title,n.body,n.read,n.created_at]);
    }
  }

  await seedIfEmpty({ force: Boolean(reset) });
  // --- API (mesmo contrato do db.js em memória) ---
  async function getState() {
    const users = (await many("SELECT * FROM app_users ORDER BY created_at ASC")).map(publicUser);
    const products = (await many("SELECT * FROM app_products ORDER BY created_at ASC")).map(mapProduct);
    const ordersRows = await many("SELECT * FROM app_orders ORDER BY created_at DESC");
    const items = await many("SELECT order_id, product_id, name, qty FROM app_order_items");
    const itemsByOrder = {};
    for (const it of items) { (itemsByOrder[it.order_id] ||= []).push({ productId: it.product_id, name: it.name, qty: it.qty }); }
    const orders = ordersRows.map((o) => mapOrder(o, itemsByOrder[o.id] || []));
    const ledger = (await many("SELECT * FROM app_ledger ORDER BY created_at DESC")).map(mapLedger);
    const postsRows = await many("SELECT * FROM app_posts ORDER BY created_at DESC");
    const comments = await many("SELECT * FROM app_comments ORDER BY created_at ASC");
    const commentsByPost = {};
    for (const c of comments) { (commentsByPost[c.post_id] ||= []).push({ id: c.id, authorName: c.author_name, body: c.body, createdAt: c.created_at }); }
    const communityPosts = postsRows.map((p) => mapPost(p, commentsByPost[p.id] || []));
    const notifications = (await many("SELECT * FROM app_notifications ORDER BY created_at DESC")).map(mapNotif);
    const routes = (await many("SELECT * FROM app_routes ORDER BY created_at ASC")).map((r) => ({ id: r.id, title: r.title, driver: r.driver, status: r.status, stopOrderIds: r.stop_order_ids || [] }));
    return { users, products, orders, ledger, communityPosts, notifications, routes };
  }

  // helpers de sessão (A2: persistente no Postgres)
  async function createSession(userId) {
    const token = crypto.randomBytes(24).toString("hex");
    await q(`INSERT INTO app_sessions(token,user_id,expires_at) VALUES($1,$2,NOW() + ($3 || ' days')::interval)`, [token, userId, String(SESSION_TTL_DAYS)]);
    return token;
  }
  async function resolveToken(token) {
    if (!token) return null;
    const row = await one(`SELECT u.* FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token=$1 AND s.expires_at > NOW()`, [token]);
    if (!row) return null;
    return mapUser(row);
  }
  async function logout(token) {
    if (token) await q("DELETE FROM app_sessions WHERE token=$1", [token]);
    return { status: 200 };
  }

  return {
    ROLES,
    publicUser: (u) => { const p = publicUser(u); return p; },
    normalizeRoles,
    // compat: getState era sync; agora async — server.js será ajustado
    getState,
    _pool: pool,

    async login({ email, password }) {
      const user = await getUserByEmail(String(email || "").trim());
      if (!user || !verifyPassword(password, user.password_hash)) return { error: "E-mail ou senha inválidos.", status: 401 };
      const token = await createSession(user.id);
      return { user: publicUser(user), token, status: 200 };
    },
    async registerUser({ name, email, neighborhood, address, notificationsEnabled = true, password }) {
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!name || !cleanEmail) return { error: "Nome e e-mail são obrigatórios.", status: 400 };
      const exists = await getUserByEmail(cleanEmail);
      if (exists) return { error: "E-mail já cadastrado.", status: 409 };
      if (!password || String(password).length < 6) return { error: "Defina uma senha com pelo menos 6 caracteres.", status: 400 };
      const base = cleanEmail.split("@")[0].replace(/[^a-z0-9._-]/gi, "").slice(0, 18) || "usuario";
      let handle = "@" + base;
      const h = await one("SELECT 1 FROM app_users WHERE handle=$1", [handle]);
      if (h) handle = "@" + base + Math.floor(Math.random() * 900 + 100);
      const id = "u_" + crypto.randomUUID().slice(0, 8);
      await q(`INSERT INTO app_users(id,name,handle,email,password_hash,role,roles,notifications_enabled,neighborhood,address,brl_balance_cents,fagulhas,faiscas)
        VALUES($1,$2,$3,$4,$5,'customer',ARRAY['customer'],$6,$7,$8,0,0,0)`,
        [id, String(name).trim(), handle, cleanEmail, hashPassword(String(password)), Boolean(notificationsEnabled), String(neighborhood || "Centro"), String(address || "Endereço a confirmar")]);
      const user = await getUserById(id);
      await notify(id, "Bem-vindo ao Cultivo!", "Sua conta foi criada. Você já pode comprar com Reais e Fagulhas.");
      const token = await createSession(id);
      return { user: publicUser(user), token, status: 201 };
    },
    resolveToken,
    logout,

    async listUsers() { return (await many("SELECT * FROM app_users ORDER BY created_at ASC")).map(publicUser); },

    async getWallet(userId) {
      const user = await getUserById(userId);
      if (!user) return { error: "Usuário não encontrado.", status: 404 };
      const ledger = (await many("SELECT * FROM app_ledger WHERE user_id=$1 ORDER BY created_at DESC", [userId])).map(mapLedger);
      return { status: 200, brlBalanceCents: user.brl_balance_cents, fagulhas: user.fagulhas, faiscas: user.faiscas, ledger };
    },

    async updateProfile(userId, patch = {}) {
      const user = await getUserById(userId);
      if (!user) return { error: "Usuário não encontrado.", status: 404 };
      const name = patch.name != null ? String(patch.name).trim() : user.name;
      const neighborhood = patch.neighborhood != null ? String(patch.neighborhood).trim() : user.neighborhood;
      const address = patch.address != null ? String(patch.address).trim() : user.address;
      const notificationsEnabled = typeof patch.notificationsEnabled === "boolean" ? patch.notificationsEnabled : user.notifications_enabled;
      await q(`UPDATE app_users SET name=$1, neighborhood=$2, address=$3, notifications_enabled=$4 WHERE id=$5`, [name, neighborhood, address, notificationsEnabled, userId]);
      return { user: publicUser(await getUserById(userId)), status: 200 };
    },

    async setUserRole(userId, role) {
      if (!ROLES.includes(role)) return { error: "Nível de acesso inválido.", status: 400 };
      const user = await getUserById(userId);
      if (!user) return { error: "Usuário não encontrado.", status: 404 };
      const roles = Array.isArray(user.roles) ? [...user.roles] : [user.role];
      if (!roles.includes(role)) roles.push(role);
      await q(`UPDATE app_users SET role=$1, roles=$2 WHERE id=$3`, [role, roles, userId]);
      return { user: publicUser(await getUserById(userId)), status: 200 };
    },

    async setUserRoles(userId, roles) {
      const list = Array.from(new Set((Array.isArray(roles) ? roles : []).filter((r) => ROLES.includes(r))));
      if (list.length === 0) return { error: "Informe ao menos um papel.", status: 400 };
      const user = await getUserById(userId);
      if (!user) return { error: "Usuário não encontrado.", status: 404 };
      await q(`UPDATE app_users SET role=$1, roles=$2 WHERE id=$3`, [list[0], list, userId]);
      return { user: publicUser(await getUserById(userId)), status: 200 };
    },
    async listProducts() { return (await many("SELECT * FROM app_products ORDER BY created_at DESC")).map(mapProduct); },

    async createProduct({ name, category, emoji = "🥬", unit, priceBrlCents, priceFaiscas = 1, stock = 10, description = "" }) {
      if (!name || priceBrlCents == null) return { error: "Nome e preço em Reais são obrigatórios.", status: 400 };
      const id = "p_" + crypto.randomUUID().slice(0, 8);
      await q(`INSERT INTO app_products(id,name,category,emoji,unit,description,price_brl_cents,price_fagulhas,price_faiscas,stock,storage,is_basket,available)
        VALUES($1,$2,$3,$4,$5,$6,$7,0,$8,$9,'ambient',false,true)`,
        [id, String(name).trim(), category || "Hortaliças", emoji, unit || "unidade", String(description || ""), Number(priceBrlCents), Number(priceFaiscas), Number(stock)]);
      return { product: mapProduct(await one("SELECT * FROM app_products WHERE id=$1", [id])), status: 201 };
    },

    async updateProduct(id, patch) {
      const prod = await one("SELECT * FROM app_products WHERE id=$1", [id]);
      if (!prod) return { error: "Produto não encontrado.", status: 404 };
      const available = typeof patch.available === "boolean" ? patch.available : prod.available;
      const stock = patch.stock != null ? Math.max(0, Number(patch.stock)) : prod.stock;
      const priceBrlCents = patch.priceBrlCents != null ? Math.max(0, Number(patch.priceBrlCents)) : prod.price_brl_cents;
      const name = patch.name != null ? String(patch.name) : prod.name;
      const category = patch.category != null ? String(patch.category) : prod.category;
      const emoji = patch.emoji != null ? String(patch.emoji) : prod.emoji;
      const unit = patch.unit != null ? String(patch.unit) : prod.unit;
      await q(`UPDATE app_products SET available=$1,stock=$2,price_brl_cents=$3,name=$4,category=$5,emoji=$6,unit=$7 WHERE id=$8`,
        [available, stock, priceBrlCents, name, category, emoji, unit, id]);
      return { product: mapProduct(await one("SELECT * FROM app_products WHERE id=$1", [id])), status: 200 };
    },

    async depositBrl({ userId, amountCents }) {
      const val = Number(amountCents);
      if (!Number.isInteger(val) || val <= 0) return { error: "Valor em centavos inválido.", status: 400 };
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const u = (await client.query("SELECT * FROM app_users WHERE id=$1 FOR UPDATE", [userId])).rows[0];
        if (!u) { await client.query("ROLLBACK"); return { error: "Usuário não encontrado.", status: 404 }; }
        await client.query("UPDATE app_users SET brl_balance_cents = brl_balance_cents + $1 WHERE id=$2", [val, userId]);
        await client.query(`INSERT INTO app_ledger(id,user_id,type,unit,amount,reason,description,created_at) VALUES($1,$2,'in','brl_cents',$3,'Adição via PIX','Saldo em conta Cultivo',NOW())`,
          ["l_" + crypto.randomUUID().slice(0, 8), userId, val]);
        await client.query("COMMIT");
      } catch (e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }
      await notify(userId, "Saldo em Reais atualizado", `Recarga de R$ ${(val / 100).toFixed(2)} confirmada.`);
      return { user: publicUser(await getUserById(userId)), status: 200 };
    },

    async issueSolidary({ userId, unit, amount, reason, description }) {
      const qty = Number(amount);
      if (!["fagulha", "faisca"].includes(unit) || !Number.isInteger(qty) || qty <= 0) return { error: "Unidade ou quantidade inválida.", status: 400 };
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const u = (await client.query("SELECT * FROM app_users WHERE id=$1 FOR UPDATE", [userId])).rows[0];
        if (!u) { await client.query("ROLLBACK"); return { error: "Usuário não encontrado.", status: 404 }; }
        const col = unit === "fagulha" ? "fagulhas" : "faiscas";
        await client.query(`UPDATE app_users SET ${col} = ${col} + $1 WHERE id=$2`, [qty, userId]);
        await client.query(`INSERT INTO app_ledger(id,user_id,type,unit,amount,reason,description,created_at) VALUES($1,$2,'in',$3,$4,$5,$6,NOW())`,
          ["l_" + crypto.randomUUID().slice(0, 8), userId, unit, qty, reason || "Reconhecimento", description || reason || "Crédito Cultivo"]);
        await client.query("COMMIT");
      } catch (e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }
      await notify(userId, "Crédito solidário recebido", `+${qty} ${unit}(s): ${reason || "Cultivo"}.`);
      return { user: publicUser(await getUserById(userId)), status: 200 };
    },

    async transferSolidary({ fromUserId, toUserId, unit, amount, note }) {
      const qty = Number(amount);
      if (!["fagulha", "faisca"].includes(unit) || !Number.isInteger(qty) || qty <= 0) return { error: "Unidade ou quantidade inválida.", status: 400 };
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const from = (await client.query("SELECT * FROM app_users WHERE id=$1 FOR UPDATE", [fromUserId])).rows[0];
        const to = (await client.query("SELECT * FROM app_users WHERE id=$1 FOR UPDATE", [toUserId])).rows[0];
        if (!from || !to) { await client.query("ROLLBACK"); return { error: "Remetente ou destinatário não encontrado.", status: 404 }; }
        const col = unit === "fagulha" ? "fagulhas" : "faiscas";
        if (from[col] < qty) { await client.query("ROLLBACK"); return { error: "Saldo solidário insuficiente.", status: 400 }; }
        await client.query(`UPDATE app_users SET ${col}=${col}-$1 WHERE id=$2`, [qty, fromUserId]);
        await client.query(`UPDATE app_users SET ${col}=${col}+$1 WHERE id=$2`, [qty, toUserId]);
        const now = new Date().toISOString();
        await client.query(`INSERT INTO app_ledger(id,user_id,type,unit,amount,reason,description,created_at) VALUES($1,$2,'out',$3,$4,'Transferência enviada',$5,$6)`,
          ["l_" + crypto.randomUUID().slice(0, 8), fromUserId, unit, qty, note || to.name, now]);
        await client.query(`INSERT INTO app_ledger(id,user_id,type,unit,amount,reason,description,created_at) VALUES($1,$2,'in',$3,$4,'Transferência recebida',$5,$6)`,
          ["l_" + crypto.randomUUID().slice(0, 8), toUserId, unit, qty, note || from.name, now]);
        await client.query("COMMIT");
      } catch (e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }
      await notify(toUserId, "Transferência recebida", `Você recebeu ${qty} ${unit}(s).`);
      const fromU = await getUserById(fromUserId); const toU = await getUserById(toUserId);
      return { from: publicUser(fromU), to: publicUser(toU), status: 200 };
    },
    async createOrder({ userId, items, payMode = "pix_manual" }) {
      if (!Array.isArray(items) || items.length === 0) return { error: "Pedido sem itens.", status: 400 };
      const client = await pool.connect();
      let order;
      try {
        await client.query("BEGIN");
        const user = (await client.query("SELECT * FROM app_users WHERE id=$1 FOR UPDATE", [userId])).rows[0];
        if (!user) { await client.query("ROLLBACK"); return { error: "Cliente não encontrado.", status: 404 }; }
        let totalBrlCents = 0, totalFagulhas = 0, totalFaiscas = 0;
        const resolved = [];
        for (const reqItem of items) {
          const prod = (await client.query("SELECT * FROM app_products WHERE id=$1 FOR UPDATE", [reqItem.productId])).rows[0];
          const qty = Number(reqItem.qty);
          if (!prod || !prod.available || !Number.isInteger(qty) || qty <= 0 || prod.stock < qty) {
            await client.query("ROLLBACK");
            return { error: `Produto indisponível ou sem estoque: ${reqItem.productId}`, status: 400 };
          }
          totalBrlCents += prod.price_brl_cents * qty;
          totalFagulhas += (prod.is_basket ? prod.price_fagulhas : 0) * qty;
          totalFaiscas += (!prod.is_basket ? prod.price_faiscas : 0) * qty;
          resolved.push({ product: prod, qty });
        }
        if (payMode === "brl_wallet" && user.brl_balance_cents < totalBrlCents) { await client.query("ROLLBACK"); return { error: "Saldo em Reais insuficiente.", status: 400 }; }
        if (payMode === "fagulha_faisca" && (user.fagulhas < totalFagulhas || user.faiscas < totalFaiscas)) { await client.query("ROLLBACK"); return { error: "Saldo de Fagulha/Faísca insuficiente.", status: 400 }; }
        for (const { product, qty } of resolved) {
          await client.query("UPDATE app_products SET stock = stock - $1 WHERE id=$2", [qty, product.id]);
        }
        const { rows: cnt } = await client.query("SELECT COUNT(*)::int AS c FROM app_orders");
        const code = `CLT-${1044 + cnt[0].c}`;
        if (payMode === "brl_wallet") {
          await client.query("UPDATE app_users SET brl_balance_cents = brl_balance_cents - $1 WHERE id=$2", [totalBrlCents, userId]);
          await client.query(`INSERT INTO app_ledger(id,user_id,type,unit,amount,reason,description,created_at) VALUES($1,$2,'out','brl_cents',$3,'Compra no Cultivo',$4,NOW())`,
            ["l_" + crypto.randomUUID().slice(0, 8), userId, totalBrlCents, `Pedido #${code}`]);
        } else if (payMode === "fagulha_faisca") {
          await client.query("UPDATE app_users SET fagulhas = fagulhas - $1, faiscas = faiscas - $2 WHERE id=$3", [totalFagulhas, totalFaiscas, userId]);
        }
        const orderId = "o_" + crypto.randomUUID().slice(0, 8);
        const createdAt = new Date().toISOString();
        await client.query(`INSERT INTO app_orders(id,code,user_id,customer_name,neighborhood,address,total_brl_cents,pay_mode,status,route_id,created_at)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8,'confirmed',NULL,$9)`,
          [orderId, code, user.id, user.name, user.neighborhood || "", user.address || "", totalBrlCents, payMode, createdAt]);
        for (const { product, qty } of resolved) {
          await client.query(`INSERT INTO app_order_items(order_id,product_id,name,qty) VALUES($1,$2,$3,$4)`, [orderId, product.id, product.name, qty]);
        }
        order = { id: orderId, code, userId: user.id, customerName: user.name, neighborhood: user.neighborhood || "", address: user.address || "", items: resolved.map(({product,qty})=>({productId:product.id,name:product.name,qty})), totalBrlCents, payMode, status: "confirmed", routeId: null, createdAt };
        await client.query("COMMIT");
        await notify(user.id, `Pedido #${code} confirmado`, `Total: R$ ${(totalBrlCents / 100).toFixed(2)}`);
        return { order, status: 201 };
      } catch (e) { try { await client.query("ROLLBACK"); } catch {} throw e; } finally { client.release(); }
    },

    async listOrders() {
      const rows = await many("SELECT * FROM app_orders ORDER BY created_at DESC");
      const items = await many("SELECT order_id, product_id, name, qty FROM app_order_items");
      const by = {}; for (const it of items) { (by[it.order_id] ||= []).push({ productId: it.product_id, name: it.name, qty: it.qty }); }
      return rows.map((o) => mapOrder(o, by[o.id] || []));
    },

    async updateOrderStatus(orderId, status) {
      const ord = await one("SELECT * FROM app_orders WHERE id=$1", [orderId]);
      if (!ord) return { error: "Pedido não encontrado.", status: 404 };
      await q("UPDATE app_orders SET status=$1 WHERE id=$2", [status, orderId]);
      await notify(ord.user_id, `Pedido #${ord.code}`, `Status atualizado para: ${status}`);
      const updated = await one("SELECT * FROM app_orders WHERE id=$1", [orderId]);
      const items = (await many("SELECT product_id,name,qty FROM app_order_items WHERE order_id=$1", [orderId])).map(i=>({productId:i.product_id,name:i.name,qty:i.qty}));
      return { order: mapOrder(updated, items), status: 200 };
    },
    async listCommunityPosts() {
      const posts = await many("SELECT * FROM app_posts ORDER BY created_at DESC");
      const comments = await many("SELECT * FROM app_comments ORDER BY created_at ASC");
      const by = {}; for (const c of comments) { (by[c.post_id] ||= []).push({ id: c.id, authorName: c.author_name, body: c.body, createdAt: c.created_at }); }
      return posts.map((p) => mapPost(p, by[p.id] || []));
    },

    async createCommunityPost({ authorId, category, title, body }) {
      const author = await getUserById(authorId);
      if (!author) return { error: "Autor não encontrado.", status: 404 };
      if (!title || !body) return { error: "Título e texto são obrigatórios.", status: 400 };
      const a = mapUser(author);
      if (category !== "Agradecimento" && !hasRole(a, "columnist") && !hasRole(a, "admin")) {
        return { error: "Apenas Colunistas ou Admins podem publicar colunas e projetos.", status: 403 };
      }
      const post = { id: "post_" + crypto.randomUUID().slice(0, 8), author_id: author.id, author_name: author.name, author_role: a.role, author_roles: a.roles, category: category || "Coluna", title: String(title).trim(), body: String(body).trim(), created_at: new Date().toISOString() };
      await q(`INSERT INTO app_posts(id,author_id,author_name,author_role,author_roles,category,title,body,created_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [post.id, post.author_id, post.author_name, post.author_role, post.author_roles, post.category, post.title, post.body, post.created_at]);
      return { post: mapPost(post, []), status: 201 };
    },

    async addComment({ postId, authorId, body }) {
      const post = await one("SELECT * FROM app_posts WHERE id=$1", [postId]);
      const author = await getUserById(authorId);
      if (!post || !author) return { error: "Publicação ou autor não encontrado.", status: 404 };
      if (!body || !String(body).trim()) return { error: "Comentário vazio.", status: 400 };
      const comment = { id: "c_" + crypto.randomUUID().slice(0, 8), post_id: postId, author_name: author.name, body: String(body).trim(), created_at: new Date().toISOString() };
      await q(`INSERT INTO app_comments(id,post_id,author_name,body,created_at) VALUES($1,$2,$3,$4,$5)`, [comment.id, comment.post_id, comment.author_name, comment.body, comment.created_at]);
      if (post.author_id !== authorId) await notify(post.author_id, "Novo comentário", `${author.name} comentou em "${post.title}".`);
      return { comment: { id: comment.id, authorName: comment.author_name, body: comment.body, createdAt: comment.created_at }, status: 201 };
    },

    async listNotifications(userId) {
      return (await many("SELECT * FROM app_notifications WHERE user_id=$1 ORDER BY created_at DESC", [userId])).map(mapNotif);
    },

    async markNotificationsRead(userId) {
      const user = await getUserById(userId);
      if (!user) return { error: "Usuário não encontrado.", status: 404 };
      const r = await q("UPDATE app_notifications SET read=true WHERE user_id=$1 AND read=false", [userId]);
      return { status: 200, changed: r.rowCount };
    },

    async listRoutes() {
      return (await many("SELECT * FROM app_routes ORDER BY created_at ASC")).map((r) => ({ id: r.id, title: r.title, driver: r.driver, status: r.status, stopOrderIds: r.stop_order_ids || [] }));
    },
    async createRoute({ title, driver = "", status = "planned", stopOrderIds = [] }) {
      if (!title) return { error: "Título da rota é obrigatório.", status: 400 };
      const id = "r_" + crypto.randomUUID().slice(0, 8);
      const stops = Array.isArray(stopOrderIds) ? stopOrderIds : [];
      await q(`INSERT INTO app_routes(id,title,driver,status,stop_order_ids) VALUES($1,$2,$3,$4,$5)`, [id, String(title).trim(), String(driver||""), String(status||"planned"), stops]);
      return { route: { id, title: String(title).trim(), driver: String(driver||""), status: String(status||"planned"), stopOrderIds: stops }, status: 201 };
    },
    async updateRoute(id, patch = {}) {
      const r = await one("SELECT * FROM app_routes WHERE id=$1", [id]);
      if (!r) return { error: "Rota não encontrada.", status: 404 };
      const title = patch.title != null ? String(patch.title) : r.title;
      const driver = patch.driver != null ? String(patch.driver) : r.driver;
      const status = patch.status != null ? String(patch.status) : r.status;
      const stopOrderIds = Array.isArray(patch.stopOrderIds) ? patch.stopOrderIds : (r.stop_order_ids || []);
      await q(`UPDATE app_routes SET title=$1,driver=$2,status=$3,stop_order_ids=$4 WHERE id=$5`, [title, driver, status, stopOrderIds, id]);
      return { route: { id, title, driver, status, stopOrderIds }, status: 200 };
    },

    async close() { await pool.end(); },
    async resetForTests() {
      // limpa dados (mantém schema) para testes isolados
      await q("DELETE FROM app_comments");
      await q("DELETE FROM app_posts");
      await q("DELETE FROM app_notifications");
      await q("DELETE FROM app_order_items");
      await q("DELETE FROM app_orders");
      await q("DELETE FROM app_ledger");
      await q("DELETE FROM app_sessions");
      await q("DELETE FROM app_routes");
      await q("DELETE FROM app_products");
      await q("DELETE FROM app_users");
      // re-seed
      // force seed by calling internal seed: easiest to just re-run by duplicating logic
    },
  };
}

module.exports = { createDb, hashPassword, verifyPassword, publicUser, hasRole, normalizeRoles, ROLE_LABELS };
