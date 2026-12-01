// Estado compartilhado em tempo real entre App Android e Painel Web
(function () {
  const STORAGE_KEY = "cultivo_prototipo_state_v2";

  const ROLE_LABELS = {
    customer: "Cliente",
    columnist: "Colunista",
    driver: "Entregador",
    admin: "Administrador",
  };

  const INITIAL_STATE = {
    currentUserId: "u_ana",
    activeCycle: {
      id: "cyc_sexta",
      title: "Entrega Fixa — Sexta-feira",
      cutoff: "Pedidos até Quinta, 18h",
      window: "Sexta entre 08h e 13h",
    },
    users: [
      {
        id: "u_ana",
        name: "Ana Silva",
        handle: "@anasilva",
        email: "ana.silva@email.com",
        role: "customer",
        notificationsEnabled: true,
        neighborhood: "Centro",
        address: "Rua das Palmeiras, 142 - Centro",
        brlBalance: 85.0,
        fagulhas: 1,
        faiscas: 18,
      },
      {
        id: "u_joao",
        name: "João Pereira",
        handle: "@joaop",
        email: "joao.pereira@email.com",
        role: "columnist",
        notificationsEnabled: true,
        neighborhood: "Jardim América",
        address: "Av. Brasil, 890 - Jardim América",
        brlBalance: 120.0,
        fagulhas: 2,
        faiscas: 12,
      },
      {
        id: "u_maria",
        name: "Maria Oliveira",
        handle: "@mariaoli",
        email: "maria.oli@email.com",
        role: "columnist",
        notificationsEnabled: true,
        neighborhood: "Vila Nova",
        address: "Rua Ipê Amarelo, 45 - Vila Nova",
        brlBalance: 42.5,
        fagulhas: 0,
        faiscas: 25,
      },
      {
        id: "u_carlos",
        name: "Carlos Souza",
        handle: "@carloss",
        email: "carlos.souza@email.com",
        role: "driver",
        notificationsEnabled: true,
        neighborhood: "São José",
        address: "Travessa da Horta, 19 - São José",
        brlBalance: 30.0,
        fagulhas: 1,
        faiscas: 6,
      },
    ],
    products: [
      {
        id: "p_cesta",
        name: "Cesta Agroecológica (10 itens)",
        category: "Cestas",
        emoji: "🧺",
        unit: "1 cesta com 10 itens da estação",
        description:
          "Seleção semanal colhida pela comunidade: hortaliças, legumes e frutas frescas sem agrotóxicos.",
        priceBrl: 55.0,
        priceFagulhas: 1,
        priceFaiscas: 20,
        stock: 18,
        available: true,
        isBasket: true,
      },
      {
        id: "p_alface",
        name: "Alface Crespa",
        category: "Hortaliças",
        emoji: "🥬",
        unit: "1 pé",
        description: "Colhida na manhã da entrega, cultivada em solo vivo.",
        priceBrl: 4.0,
        priceFagulhas: 0,
        priceFaiscas: 2,
        stock: 42,
        available: true,
        isBasket: false,
      },
      {
        id: "p_cheiro",
        name: "Cheiro-Verde",
        category: "Hortaliças",
        emoji: "🌿",
        unit: "1 maço generoso",
        description: "Cebolinha e salsinha frescas do canteiro agroecológico.",
        priceBrl: 2.5,
        priceFagulhas: 0,
        priceFaiscas: 1,
        stock: 50,
        available: true,
        isBasket: false,
      },
      {
        id: "p_banana",
        name: "Cacho de Banana Prata",
        category: "Frutas",
        emoji: "🍌",
        unit: "1 cacho (~1,5 kg)",
        description: "Banana madurada naturalmente no pé, doce e nutritiva.",
        priceBrl: 10.0,
        priceFagulhas: 0,
        priceFaiscas: 5,
        stock: 20,
        available: true,
        isBasket: false,
      },
      {
        id: "p_mamao",
        name: "Mamão Formosa",
        category: "Frutas",
        emoji: "🥭",
        unit: "1 unidade",
        description: "Fruta de polpa macia, colhida no ponto ideal.",
        priceBrl: 6.0,
        priceFagulhas: 0,
        priceFaiscas: 2,
        stock: 24,
        available: true,
        isBasket: false,
      },
      {
        id: "p_feijao",
        name: "Feijão Carioca Agroecológico",
        category: "Leguminosas",
        emoji: "🫘",
        unit: "1 kg",
        description: "Grão selecionado da safra familiar, cozimento rápido.",
        priceBrl: 11.0,
        priceFagulhas: 0,
        priceFaiscas: 4,
        stock: 30,
        available: true,
        isBasket: false,
      },
      {
        id: "p_mandioca",
        name: "Mandioca Descascada",
        category: "Leguminosas",
        emoji: "🥔",
        unit: "1 kg",
        description: "Embalada a vácuo no mesmo dia da colheita.",
        priceBrl: 8.0,
        priceFagulhas: 0,
        priceFaiscas: 3,
        stock: 16,
        available: true,
        isBasket: false,
      },
    ],
    cart: [],
    ledger: [
      {
        id: "l_brl_1",
        userId: "u_ana",
        type: "in",
        unit: "brl",
        amount: 100.0,
        reason: "Adição via PIX",
        description: "Recarga de conta Cultivo",
        createdAt: "Seg, 09:15",
      },
      {
        id: "l_brl_2",
        userId: "u_ana",
        type: "out",
        unit: "brl",
        amount: 15.0,
        reason: "Compra no Cultivo",
        description: "Pedido #CLT-1035 (Feijão + Alface)",
        createdAt: "Sex passada",
      },
      {
        id: "l_1",
        userId: "u_ana",
        type: "in",
        unit: "fagulha",
        amount: 1,
        reason: "Trabalho voluntário",
        description: "Mutirão de plantio e compostagem (Sábado)",
        createdAt: "Ontem, 16:40",
      },
      {
        id: "l_2",
        userId: "u_ana",
        type: "in",
        unit: "faisca",
        amount: 12,
        reason: "Reconhecimento",
        description: "Apoio na organização das cestas da semana",
        createdAt: "Seg, 11:20",
      },
      {
        id: "l_3",
        userId: "u_ana",
        type: "in",
        unit: "faisca",
        amount: 10,
        reason: "Transferência recebida",
        description: "Enviado por João Pereira (@joaop)",
        createdAt: "Dom, 19:05",
      },
      {
        id: "l_4",
        userId: "u_ana",
        type: "out",
        unit: "faisca",
        amount: 4,
        reason: "Compra no Cultivo",
        description: "Pedido #CLT-1038 (Alface + Mamão)",
        createdAt: "Sex passada",
      },
    ],
    notifications: [
      {
        id: "n_1",
        userId: "u_ana",
        title: "Ciclo da semana aberto",
        body: "Pedidos para a Entrega Fixa de Sexta-feira ficam abertos até Quinta, 18h.",
        read: false,
        createdAt: "Hoje, 08:00",
      },
      {
        id: "n_2",
        userId: "u_ana",
        title: "Crédito recebido: 1 Fagulha",
        body: "Você recebeu 1 Fagulha por Trabalho voluntário no mutirão de sábado.",
        read: false,
        createdAt: "Ontem, 16:40",
      },
    ],
    communityPosts: [
      {
        id: "post_1",
        authorId: "u_joao",
        authorName: "João Pereira",
        authorRole: "Colunista",
        category: "Coluna",
        title: "Por que comprar direto do produtor transforma o bairro",
        body: "Quando escolhemos alimentos agroecológicos locais, reduzimos intermediários, preservamos nascentes e fortalecemos famílias agricultoras da nossa cidade.",
        createdAt: "Ontem, 18:10",
        comments: [
          {
            id: "c_1",
            authorName: "Maria Oliveira",
            body: "Excelente reflexão, João. O sabor das hortaliças colhidas na semana faz toda a diferença.",
            createdAt: "Ontem, 19:02",
          },
          {
            id: "c_2",
            authorName: "Ana Silva",
            body: "Concordo! E poder acompanhar as entregas fixas facilita muito o planejamento em casa.",
            createdAt: "Hoje, 07:45",
          },
        ],
      },
      {
        id: "post_2",
        authorId: "u_maria",
        authorName: "Maria Oliveira",
        authorRole: "Colunista",
        category: "Projeto Social",
        title: "Mutirão de compostagem comunitária — Sábado às 9h",
        body: "Vamos ampliar os canteiros da horta urbana do São José. Participantes recebem reconhecimento em Faíscas/Fagulhas e café solidário.",
        createdAt: "Seg, 14:30",
        comments: [
          {
            id: "c_3",
            authorName: "Carlos Souza",
            body: "Estarei lá ajudando no transporte das mudas!",
            createdAt: "Seg, 15:12",
          },
        ],
      },
      {
        id: "post_3",
        authorId: "u_ana",
        authorName: "Ana Silva",
        authorRole: "Cliente",
        category: "Agradecimento",
        title: "Agradecimento pela cesta da última sexta",
        body: "Muito obrigada à equipe da colheita e ao entregador. Chegou tudo fresco e bem embalado.",
        createdAt: "Sáb, 13:20",
        comments: [],
      },
    ],
    orders: [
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
        totalBrl: 65.0,
        paymentLabel: "R$ 65,00 (1 Fagulha + 5 Faíscas)",
        status: "confirmed",
        routeId: "r_1",
        createdAt: "Hoje, 08:15",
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
        totalBrl: 24.0,
        paymentLabel: "R$ 24,00 (10 Faíscas)",
        status: "preparing",
        routeId: "r_1",
        createdAt: "Hoje, 08:30",
      },
      {
        id: "o_1043",
        code: "CLT-1043",
        userId: "u_carlos",
        customerName: "Carlos Souza",
        neighborhood: "São José",
        address: "Travessa da Horta, 19 - São José",
        items: [
          { productId: "p_cesta", name: "Cesta Agroecológica (10 itens)", qty: 1 },
        ],
        totalBrl: 55.0,
        paymentLabel: "R$ 55,00 (PIX Simples)",
        status: "confirmed",
        routeId: null,
        createdAt: "Hoje, 08:45",
      },
    ],
    routes: [
      {
        id: "r_1",
        title: "Rota Sexta — Manhã (Entregador Lucas)",
        driver: "Lucas Mendes",
        status: "planned",
        stopOrderIds: ["o_1041", "o_1042"],
      },
    ],
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(INITIAL_STATE);
      return JSON.parse(raw);
    } catch {
      return clone(INITIAL_STATE);
    }
  }

  let state = loadState();
  const listeners = new Set();

  function saveAndNotify() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
    listeners.forEach((fn) => fn(state));
  }

  function formatBrl(value) {
    return "R$ " + Number(value || 0).toFixed(2).replace(".", ",");
  }

  function formatNowLabel() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return `Hoje, ${hh}:${mm}`;
  }

  function pushNotification(userId, title, body) {
    const target = state.users.find((u) => u.id === userId);
    if (!target || !target.notificationsEnabled) return;
    state.notifications.unshift({
      id: "n_" + Date.now() + "_" + Math.floor(Math.random() * 999),
      userId,
      title,
      body,
      read: false,
      createdAt: formatNowLabel(),
    });
  }

  function showToast(message) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  window.CultivoStore = {
    ROLE_LABELS,
    getState: () => state,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    reset: () => {
      state = clone(INITIAL_STATE);
      saveAndNotify();
      showToast("Dados de demonstração restaurados.");
    },
    getCurrentUser: () => state.users.find((u) => u.id === state.currentUserId) || state.users[0],
    switchCurrentUser: (userId) => {
      if (!state.users.some((u) => u.id === userId)) return;
      state.currentUserId = userId;
      saveAndNotify();
      const u = window.CultivoStore.getCurrentUser();
      showToast(`Conta ativa: ${u.name} (${ROLE_LABELS[u.role] || u.role})`);
    },
    formatBrl,
    showToast,

    // Auto-cadastro do cliente e atualização de perfil/notificações
    registerCustomer: ({ name, email, neighborhood, address, notificationsEnabled }) => {
      const cleanEmail = (email || "").trim().toLowerCase();
      if (!name || !cleanEmail) {
        return { ok: false, error: "Informe nome completo e e-mail." };
      }
      if (state.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: "Este e-mail já está cadastrado." };
      }
      const handleBase = "@" + name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12);
      const id = "u_" + Date.now();
      state.users.push({
        id,
        name: name.trim(),
        handle: handleBase || "@membro",
        email: cleanEmail,
        role: "customer",
        notificationsEnabled: Boolean(notificationsEnabled),
        neighborhood: (neighborhood || "Centro").trim(),
        address: (address || "Endereço na cidade").trim(),
        brlBalance: 0,
        fagulhas: 0,
        faiscas: 0,
      });
      state.currentUserId = id;
      pushNotification(id, "Bem-vindo(a) ao Cultivo", "Seu cadastro foi criado. Você já pode comprar ou acompanhar a comunidade.");
      saveAndNotify();
      showToast(`Cadastro criado para ${name.trim()}!`);
      return { ok: true };
    },

    updateCurrentProfile: ({ email, neighborhood, address, notificationsEnabled }) => {
      const user = window.CultivoStore.getCurrentUser();
      if (email) user.email = email.trim();
      if (neighborhood) user.neighborhood = neighborhood.trim();
      if (address) user.address = address.trim();
      user.notificationsEnabled = Boolean(notificationsEnabled);
      saveAndNotify();
      showToast("Dados e preferências atualizados.");
    },

    markAllNotificationsRead: () => {
      const user = window.CultivoStore.getCurrentUser();
      state.notifications.forEach((n) => {
        if (n.userId === user.id) n.read = true;
      });
      saveAndNotify();
    },

    // Depósito simples em Reais (via PIX)
    depositBrl: (amount) => {
      const user = window.CultivoStore.getCurrentUser();
      const val = Number(amount);
      if (!val || val <= 0) return { ok: false, error: "Informe um valor válido em reais." };
      user.brlBalance = Number((user.brlBalance + val).toFixed(2));
      state.ledger.unshift({
        id: "l_brl_" + Date.now(),
        userId: user.id,
        type: "in",
        unit: "brl",
        amount: val,
        reason: "Adição via PIX",
        description: "Recarga em Reais na conta Cultivo",
        createdAt: formatNowLabel(),
      });
      pushNotification(user.id, "Saldo adicionado", `${formatBrl(val)} creditado na sua carteira Cultivo.`);
      saveAndNotify();
      showToast(`${formatBrl(val)} adicionado à carteira!`);
      return { ok: true };
    },

    // Carrinho e Pedidos (prioridade em R$)
    addToCart: (productId) => {
      const prod = state.products.find((p) => p.id === productId);
      if (!prod || !prod.available || prod.stock <= 0) return;
      const existing = state.cart.find((c) => c.productId === productId);
      if (existing) {
        if (existing.qty < prod.stock) existing.qty += 1;
      } else {
        state.cart.push({ productId, qty: 1 });
      }
      saveAndNotify();
      showToast(`${prod.name} adicionado à cesta`);
    },

    updateCartQty: (productId, delta) => {
      const idx = state.cart.findIndex((c) => c.productId === productId);
      if (idx === -1) return;
      state.cart[idx].qty += delta;
      if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
      saveAndNotify();
    },

    placeOrder: ({ payMode, useFagulhas, useFaiscas, pixNote }) => {
      const user = window.CultivoStore.getCurrentUser();
      if (!state.cart.length) return { ok: false, error: "Cesta vazia." };

      const cartProducts = state.cart
        .map((c) => {
          const p = state.products.find((pr) => pr.id === c.productId);
          return p ? { ...p, qty: c.qty } : null;
        })
        .filter(Boolean);

      const totalBrl = cartProducts.reduce((s, it) => s + it.priceBrl * it.qty, 0);

      if (payMode === "brl_wallet" && user.brlBalance < totalBrl) {
        return { ok: false, error: "Saldo em Reais insuficiente." };
      }
      if (useFagulhas > user.fagulhas || useFaiscas > user.faiscas) {
        return { ok: false, error: "Saldo insuficiente de Fagulha/Faísca." };
      }

      const items = cartProducts.map((p) => {
        const ref = state.products.find((pr) => pr.id === p.id);
        if (ref) ref.stock = Math.max(0, ref.stock - p.qty);
        return { productId: p.id, name: p.name, qty: p.qty };
      });

      const orderNum = 1044 + state.orders.length;
      const code = `CLT-${orderNum}`;

      if (payMode === "brl_wallet") {
        user.brlBalance = Number((user.brlBalance - totalBrl).toFixed(2));
        state.ledger.unshift({
          id: "l_brl_" + Date.now(),
          userId: user.id,
          type: "out",
          unit: "brl",
          amount: totalBrl,
          reason: "Compra no Cultivo",
          description: `Pedido #${code}`,
          createdAt: formatNowLabel(),
        });
      }

      if (useFagulhas > 0) {
        user.fagulhas -= useFagulhas;
        state.ledger.unshift({
          id: "l_" + Date.now() + "_fg",
          userId: user.id,
          type: "out",
          unit: "fagulha",
          amount: useFagulhas,
          reason: "Compra no Cultivo",
          description: `Pedido #${code}`,
          createdAt: formatNowLabel(),
        });
      }
      if (useFaiscas > 0) {
        user.faiscas -= useFaiscas;
        state.ledger.unshift({
          id: "l_" + Date.now() + "_fs",
          userId: user.id,
          type: "out",
          unit: "faisca",
          amount: useFaiscas,
          reason: "Compra no Cultivo",
          description: `Pedido #${code}`,
          createdAt: formatNowLabel(),
        });
      }

      let paymentLabel = `${formatBrl(totalBrl)} — PIX Simples`;
      if (payMode === "brl_wallet") {
        paymentLabel = `${formatBrl(totalBrl)} — Saldo em Reais`;
      } else if (payMode === "solidary") {
        const sParts = [];
        if (useFagulhas > 0) sParts.push(`${useFagulhas} Fagulha(s)`);
        if (useFaiscas > 0) sParts.push(`${useFaiscas} Faísca(s)`);
        paymentLabel = `${formatBrl(totalBrl)} (pago com ${sParts.join(" + ")})`;
      } else if (payMode === "hybrid") {
        paymentLabel = `${formatBrl(totalBrl)} (Moeda Solidária + PIX)`;
      } else if (pixNote) {
        paymentLabel = `${formatBrl(totalBrl)} — PIX (${pixNote})`;
      }

      state.orders.unshift({
        id: "o_" + Date.now(),
        code,
        userId: user.id,
        customerName: user.name,
        neighborhood: user.neighborhood,
        address: user.address,
        items,
        totalBrl,
        paymentLabel,
        status: "confirmed",
        routeId: null,
        createdAt: formatNowLabel(),
      });

      state.cart = [];
      pushNotification(user.id, `Pedido #${code} confirmado`, `Valor de ${formatBrl(totalBrl)} registrado para ${state.activeCycle.title}.`);
      saveAndNotify();
      showToast(`Pedido #${code} confirmado!`);
      return { ok: true, code };
    },

    // Transferência P2P de Fagulhas / Faíscas
    transferCurrency: ({ toUserId, unit, amount, note }) => {
      const from = window.CultivoStore.getCurrentUser();
      const to = state.users.find((u) => u.id === toUserId);
      const qty = Number(amount);
      if (!to || qty <= 0 || !Number.isInteger(qty)) {
        return { ok: false, error: "Informe uma quantidade inteira válida." };
      }
      if (unit === "fagulha" && from.fagulhas < qty) {
        return { ok: false, error: "Saldo de Fagulhas insuficiente." };
      }
      if (unit === "faisca" && from.faiscas < qty) {
        return { ok: false, error: "Saldo de Faíscas insuficiente." };
      }

      if (unit === "fagulha") {
        from.fagulhas -= qty;
        to.fagulhas += qty;
      } else {
        from.faiscas -= qty;
        to.faiscas += qty;
      }

      state.ledger.unshift({
        id: "l_" + Date.now(),
        userId: from.id,
        type: "out",
        unit,
        amount: qty,
        reason: "Transferência enviada",
        description: `Para ${to.name} (${to.handle})${note ? " — " + note : ""}`,
        createdAt: formatNowLabel(),
      });

      state.ledger.unshift({
        id: "l_" + (Date.now() + 1),
        userId: to.id,
        type: "in",
        unit,
        amount: qty,
        reason: "Transferência recebida",
        description: `De ${from.name} (${from.handle})${note ? " — " + note : ""}`,
        createdAt: formatNowLabel(),
      });

      pushNotification(to.id, "Transferência recebida", `${from.name} enviou ${qty} ${unit === "fagulha" ? "Fagulha(s)" : "Faísca(s)"} para você.`);
      saveAndNotify();
      showToast(`Transferência enviada para ${to.name}.`);
      return { ok: true };
    },

    // Comunidade (Colunistas, Projetos Sociais/Políticos e Comentários)
    addCommunityPost: ({ category, title, body }) => {
      const user = window.CultivoStore.getCurrentUser();
      if (!title.trim() || !body.trim()) {
        return { ok: false, error: "Preencha título e texto da publicação." };
      }
      if (category !== "Agradecimento" && !["columnist", "admin"].includes(user.role)) {
        return { ok: false, error: "Apenas Colunistas ou Administradores publicam colunas e projetos." };
      }
      state.communityPosts.unshift({
        id: "post_" + Date.now(),
        authorId: user.id,
        authorName: user.name,
        authorRole: ROLE_LABELS[user.role] || "Membro",
        category,
        title: title.trim(),
        body: body.trim(),
        createdAt: formatNowLabel(),
        comments: [],
      });
      saveAndNotify();
      showToast("Publicação enviada para a Comunidade.");
      return { ok: true };
    },

    addComment: (postId, text) => {
      const user = window.CultivoStore.getCurrentUser();
      const post = state.communityPosts.find((p) => p.id === postId);
      if (!post || !text.trim()) return;
      post.comments.push({
        id: "c_" + Date.now(),
        authorName: user.name,
        body: text.trim(),
        createdAt: formatNowLabel(),
      });
      if (post.authorId && post.authorId !== user.id) {
        pushNotification(post.authorId, "Novo comentário", `${user.name} comentou em "${post.title}".`);
      }
      saveAndNotify();
    },

    // Painel Administrativo
    setUserRole: (userId, role) => {
      const u = state.users.find((usr) => usr.id === userId);
      if (!u || !ROLE_LABELS[role]) return;
      u.role = role;
      pushNotification(u.id, "Nível de acesso atualizado", `Seu perfil agora possui acesso de ${ROLE_LABELS[role]}.`);
      saveAndNotify();
      showToast(`${u.name} agora é ${ROLE_LABELS[role]}.`);
    },

    toggleProductAvailable: (productId) => {
      const p = state.products.find((pr) => pr.id === productId);
      if (!p) return;
      p.available = !p.available;
      saveAndNotify();
      showToast(`${p.name}: ${p.available ? "disponível no App" : "pausado no App"}`);
    },

    createProduct: ({ name, category, emoji, unit, priceFaiscas, priceBrl, stock }) => {
      state.products.unshift({
        id: "p_" + Date.now(),
        name,
        category,
        emoji: emoji || "🥬",
        unit,
        description: "Produto agroecológico cadastrado no Painel Cultivo.",
        priceBrl: Number(priceBrl) || 5,
        priceFagulhas: 0,
        priceFaiscas: Number(priceFaiscas) || 1,
        stock: Number(stock) || 10,
        available: true,
        isBasket: false,
      });
      saveAndNotify();
      showToast(`${name} cadastrado e publicado no App.`);
    },

    issueCurrency: ({ userId, unit, amount, reason, description }) => {
      const target = state.users.find((u) => u.id === userId);
      const qty = Number(amount);
      if (!target || qty <= 0) return;
      if (unit === "fagulha") target.fagulhas += qty;
      else target.faiscas += qty;

      state.ledger.unshift({
        id: "l_" + Date.now(),
        userId: target.id,
        type: "in",
        unit,
        amount: qty,
        reason,
        description: description || reason,
        createdAt: formatNowLabel(),
      });
      pushNotification(
        target.id,
        "Moeda solidária recebida",
        `Você recebeu +${qty} ${unit === "fagulha" ? "Fagulha(s)" : "Faísca(s)"} (${reason}).`
      );
      saveAndNotify();
      showToast(`Creditado +${qty} ${unit === "fagulha" ? "Fagulha(s)" : "Faísca(s)"} para ${target.name}`);
    },

    advanceOrderStatus: (orderId, nextStatus) => {
      const ord = state.orders.find((o) => o.id === orderId);
      if (!ord) return;
      ord.status = nextStatus;
      const labels = {
        preparing: "em separação",
        out_for_delivery: "saiu para entrega",
        delivered: "entregue",
      };
      pushNotification(ord.userId, `Pedido #${ord.code}`, `Status atualizado: ${labels[nextStatus] || nextStatus}.`);
      saveAndNotify();
      showToast(`Pedido #${ord.code} atualizado.`);
    },

    addOrderToRoute: (orderId, routeId) => {
      const ord = state.orders.find((o) => o.id === orderId);
      const route = state.routes.find((r) => r.id === routeId);
      if (!ord || !route) return;
      state.routes.forEach((r) => {
        r.stopOrderIds = r.stopOrderIds.filter((id) => id !== orderId);
      });
      route.stopOrderIds.push(orderId);
      ord.routeId = route.id;
      saveAndNotify();
      showToast(`#${ord.code} incluído na ${route.title}`);
    },

    moveStopInRoute: (routeId, index, delta) => {
      const route = state.routes.find((r) => r.id === routeId);
      if (!route) return;
      const targetIdx = index + delta;
      if (targetIdx < 0 || targetIdx >= route.stopOrderIds.length) return;
      const arr = route.stopOrderIds;
      [arr[index], arr[targetIdx]] = [arr[targetIdx], arr[index]];
      saveAndNotify();
    },

    createRoute: ({ title, driver }) => {
      const id = "r_" + Date.now();
      state.routes.push({
        id,
        title: title || "Nova Rota na Cidade",
        driver: driver || "Entregador da Equipe",
        status: "planned",
        stopOrderIds: [],
      });
      saveAndNotify();
      showToast(`Rota "${title}" criada.`);
      return id;
    },
  };
})();
