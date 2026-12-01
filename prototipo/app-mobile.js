// Protótipo do App Mobile Android — Estilo Bancário Sóbrio (Itaú + Flash Benefícios)
(function () {
  const Store = window.CultivoStore;

  const ICONS = {
    home: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    market: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    wallet: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>',
    community: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    orders: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    eye: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>',
    bell: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    cart: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>',
    truck: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>',
    plus: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
    swap: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
    info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
    arrowDown: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>',
    arrowUp: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>',
    basket: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 11-1 9"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"/><path d="m9 11 1 9"/><path d="m5 11 4-7"/></svg>',
    pen: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  };

  const ui = {
    tab: "home", // home | market | wallet | community | orders
    walletSubTab: "brl", // brl | solidary
    hideBalances: false,
    category: "Todos",
    search: "",
    ledgerFilter: "all",
    communityFilter: "Tudo",
    sheet: null, // null | { type: 'product'|'cart'|'transfer'|'how_to_earn'|'deposit_brl'|'notifications'|'profile'|'new_post', productId? }
  };

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cartCount() {
    return Store.getState().cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function unreadNotifCount() {
    const user = Store.getCurrentUser();
    return Store.getState().notifications.filter((n) => n.userId === user.id && !n.read).length;
  }

  function renderNav() {
    const nav = document.getElementById("mobile-nav");
    const tabs = [
      { id: "home", icon: ICONS.home, label: "Início" },
      { id: "market", icon: ICONS.market, label: "Mercado" },
      { id: "wallet", icon: ICONS.wallet, label: "Carteira" },
      { id: "community", icon: ICONS.community, label: "Comunidade" },
      { id: "orders", icon: ICONS.orders, label: "Pedidos" },
    ];
    nav.innerHTML = tabs
      .map(
        (t) => `
      <button class="nav-item ${ui.tab === t.id ? "active" : ""}" data-tab="${t.id}">
        <span class="svg-ico">${t.icon}</span>
        <span>${t.label}</span>
      </button>`
      )
      .join("");

    nav.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.onclick = () => {
        ui.tab = btn.dataset.tab;
        renderMobile();
      };
    });
  }

  function renderTopBar(showWalletHero = false) {
    const user = Store.getCurrentUser();
    const initials = user.name
      .split(" ")
      .slice(0, 2)
      .map((n) => n[0])
      .join("");
    const count = cartCount();
    const notifs = unreadNotifCount();
    const roleLabel = Store.ROLE_LABELS[user.role] || "Cliente";

    const brlText = ui.hideBalances ? "R$ •••••" : Store.formatBrl(user.brlBalance);
    const solidaryText = ui.hideBalances
      ? "•• Fagulha • •• Faíscas"
      : `${user.fagulhas} Fagulha • ${user.faiscas} Faíscas`;

    return `
      <div class="app-topbar">
        <div class="app-topbar-row ${showWalletHero ? "has-hero" : ""}">
          <button class="app-user-btn" data-sheet="profile" title="Perfil, cadastro e nível de acesso">
            <div class="avatar-circle">${esc(initials)}</div>
            <div>
              <small>${esc(roleLabel)} • ${esc(user.neighborhood)}</small>
              <strong>Olá, ${esc(user.name.split(" ")[0])}</strong>
            </div>
          </button>
          <div style="display:flex;gap:6px;">
            <button class="icon-pill-btn" id="btn-toggle-eye" title="Ocultar ou exibir valores">
              ${ui.hideBalances ? ICONS.eyeOff : ICONS.eye}
            </button>
            <button class="icon-pill-btn" data-sheet="notifications" title="Notificações">
              ${ICONS.bell}
              ${notifs > 0 ? `<span class="cart-badge">${notifs}</span>` : ""}
            </button>
            <button class="icon-pill-btn" id="btn-open-cart" title="Abrir cesta">
              ${ICONS.cart}
              ${count > 0 ? `<span class="cart-badge">${count}</span>` : ""}
            </button>
          </div>
        </div>

        ${
          showWalletHero
            ? `
          <div class="wallet-hero">
            <div class="wallet-hero-head">
              <span>Resumo da Conta Cultivo</span>
              <button class="link-action" style="color:#d6e8dd" data-goto="wallet">Abrir Carteira ›</button>
            </div>
            <div class="wallet-split">
              <div class="bal-primary">
                <div class="bal-label">Saldo em Reais</div>
                <div class="bal-value tabular">${brlText}</div>
                <div class="bal-sub">Conta principal (R$)</div>
              </div>
              <div class="bal-secondary">
                <div class="bal-label">Moeda Solidária</div>
                <div class="bal-value tabular">${solidaryText}</div>
                <div class="bal-sub">Fagulhas e Faíscas</div>
              </div>
            </div>
          </div>`
            : ""
        }
      </div>
    `;
  }

  function renderProductCard(p) {
    const solidaryAlt = p.isBasket
      ? `ou ${p.priceFagulhas} Fagulha`
      : `ou ${p.priceFaiscas} Faísca${p.priceFaiscas > 1 ? "s" : ""}`;
    return `
      <article class="product-card" data-open-product="${p.id}">
        <div class="product-emoji">
          <span class="product-tag">${esc(p.category)}</span>
          ${esc(p.emoji)}
        </div>
        <h4>${esc(p.name)}</h4>
        <div class="product-unit">${esc(p.unit)} • Estoque: ${p.stock}</div>
        <div class="product-price-row">
          <div>
            <span class="price-brl-main tabular">${Store.formatBrl(p.priceBrl)}</span>
            <span class="price-solidary-sub">${solidaryAlt}</span>
          </div>
          <button class="btn-add-mini" data-quick-add="${p.id}" title="Adicionar">${ICONS.plus}</button>
        </div>
      </article>
    `;
  }

  function renderHome() {
    const state = Store.getState();
    const available = state.products.filter((p) => p.available && p.stock > 0).slice(0, 4);

    return `
      ${renderTopBar(true)}
      <div class="quick-actions">
        <button class="quick-action-btn" data-goto="market">
          <span class="quick-action-ico">${ICONS.market}</span>
          <span>Mercado</span>
        </button>
        <button class="quick-action-btn" data-goto-cat="Cestas">
          <span class="quick-action-ico">${ICONS.basket}</span>
          <span>Cesta 10 itens</span>
        </button>
        <button class="quick-action-btn" data-goto="wallet">
          <span class="quick-action-ico">${ICONS.wallet}</span>
          <span>Carteira</span>
        </button>
        <button class="quick-action-btn" data-goto="community">
          <span class="quick-action-ico">${ICONS.community}</span>
          <span>Comunidade</span>
        </button>
      </div>

      <div class="section-pad">
        <div class="cycle-banner">
          <div class="cycle-ico">${ICONS.truck}</div>
          <div>
            <strong>${esc(state.activeCycle.title)}</strong>
            <span>${esc(state.activeCycle.cutoff)} • ${esc(state.activeCycle.window)}</span>
          </div>
        </div>
      </div>

      <div class="section-pad">
        <div class="section-title-row">
          <h3>Colheita da semana</h3>
          <button class="link-action" data-goto="market">Ver catálogo ›</button>
        </div>
        <div class="product-grid">
          ${available.map(renderProductCard).join("")}
        </div>
      </div>
    `;
  }

  function renderMarket() {
    const state = Store.getState();
    const categories = ["Todos", "Cestas", "Hortaliças", "Frutas", "Leguminosas"];

    const filtered = state.products.filter((p) => {
      if (!p.available) return false;
      const matchCat = ui.category === "Todos" || p.category === ui.category;
      const matchSearch =
        !ui.search ||
        p.name.toLowerCase().includes(ui.search.toLowerCase()) ||
        p.category.toLowerCase().includes(ui.search.toLowerCase());
      return matchCat && matchSearch;
    });

    return `
      ${renderTopBar(false)}
      <div class="section-pad">
        <input
          id="mobile-search"
          class="search-input"
          type="search"
          placeholder="Buscar alface, banana, cesta..."
          value="${esc(ui.search)}"
        />
      </div>

      <div class="section-pad">
        <div class="chips-row">
          ${categories
            .map(
              (c) => `
            <button class="chip ${ui.category === c ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>
          `
            )
            .join("")}
        </div>
      </div>

      <div class="section-pad">
        ${
          filtered.length === 0
            ? `<div class="card-white"><p style="font-size:12.5px;color:var(--text-secondary)">Nenhum alimento encontrado.</p></div>`
            : `<div class="product-grid">${filtered.map(renderProductCard).join("")}</div>`
        }
      </div>
    `;
  }

  function renderWallet() {
    const state = Store.getState();
    const user = Store.getCurrentUser();
    const isBrl = ui.walletSubTab === "brl";

    const entries = state.ledger.filter((e) => {
      if (e.userId !== user.id) return false;
      if (isBrl && e.unit !== "brl") return false;
      if (!isBrl && e.unit === "brl") return false;
      if (!isBrl && ui.ledgerFilter !== "all" && e.type !== ui.ledgerFilter) return false;
      return true;
    });

    const brlDisplay = ui.hideBalances ? "R$ •••••" : Store.formatBrl(user.brlBalance);
    const fgDisplay = ui.hideBalances ? "••" : user.fagulhas;
    const fsDisplay = ui.hideBalances ? "••" : user.faiscas;

    return `
      ${renderTopBar(false)}
      <div class="section-pad">
        <div class="segmented-tabs">
          <button class="seg-btn ${isBrl ? "active" : ""}" data-wtab="brl">Reais (R$)</button>
          <button class="seg-btn ${!isBrl ? "active" : ""}" data-wtab="solidary">Fagulhas & Faíscas</button>
        </div>
      </div>

      ${
        isBrl
          ? `
        <div class="section-pad">
          <div class="card-white">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <span style="font-size:11.5px;color:var(--text-secondary);">Saldo disponível em conta</span>
                <div class="tabular" style="font-size:24px;font-weight:800;color:var(--green-deep);margin-top:2px;">${brlDisplay}</div>
              </div>
              <button class="btn-primary" style="width:auto;padding:9px 13px;" data-sheet="deposit_brl">Adicionar via PIX</button>
            </div>
          </div>
        </div>

        <div class="section-pad">
          <div class="section-title-row">
            <h3>Extrato em Reais</h3>
          </div>
          <div class="card-white">
            ${
              entries.length === 0
                ? `<p style="font-size:12px;color:var(--text-muted)">Nenhuma movimentação em reais.</p>`
                : entries
                    .map(
                      (e) => `
                <div class="ledger-item">
                  <div class="ledger-left">
                    <div class="ledger-ico ${e.type}">${e.type === "in" ? ICONS.arrowDown : ICONS.arrowUp}</div>
                    <div>
                      <div class="ledger-title">${esc(e.reason)}</div>
                      <div class="ledger-date">${esc(e.description)} • ${esc(e.createdAt)}</div>
                    </div>
                  </div>
                  <div class="ledger-amount tabular ${e.type}">
                    ${e.type === "in" ? "+" : "-"}${Store.formatBrl(e.amount)}
                  </div>
                </div>`
                    )
                    .join("")
            }
          </div>
        </div>
      `
          : `
        <div class="section-pad">
          <div class="card-white">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
              <div style="background:var(--surface-soft);padding:10px 12px;border-radius:10px;border:1px solid var(--border-light);">
                <span style="font-size:11px;color:var(--text-secondary);">Fagulhas (Cestas)</span>
                <div class="tabular" style="font-size:20px;font-weight:800;color:var(--text-primary);margin-top:2px;">${fgDisplay}</div>
                <span style="font-size:10px;color:var(--text-muted);">1 Fagulha = 1 cesta (10 itens)</span>
              </div>
              <div style="background:var(--surface-soft);padding:10px 12px;border-radius:10px;border:1px solid var(--border-light);">
                <span style="font-size:11px;color:var(--text-secondary);">Faíscas (Avulsos)</span>
                <div class="tabular" style="font-size:20px;font-weight:800;color:var(--text-primary);margin-top:2px;">${fsDisplay}</div>
                <span style="font-size:10px;color:var(--text-muted);">Usadas em itens individuais</span>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button class="btn-primary" style="display:flex;align-items:center;justify-content:center;gap:6px;" data-sheet="transfer">
                ${ICONS.swap} <span>Transferir</span>
              </button>
              <button class="btn-secondary" style="display:flex;align-items:center;justify-content:center;gap:6px;" data-sheet="how_to_earn">
                ${ICONS.info} <span>Como ganhar</span>
              </button>
            </div>
          </div>
        </div>

        <div class="section-pad">
          <div class="section-title-row">
            <h3>Extrato Solidário</h3>
            <div style="display:flex;gap:4px;">
              <button class="chip ${ui.ledgerFilter === "all" ? "active" : ""}" data-lfilter="all" style="padding:4px 8px;font-size:10.5px;">Tudo</button>
              <button class="chip ${ui.ledgerFilter === "in" ? "active" : ""}" data-lfilter="in" style="padding:4px 8px;font-size:10.5px;">Entradas</button>
              <button class="chip ${ui.ledgerFilter === "out" ? "active" : ""}" data-lfilter="out" style="padding:4px 8px;font-size:10.5px;">Saídas</button>
            </div>
          </div>
          <div class="card-white">
            ${
              entries.length === 0
                ? `<p style="font-size:12px;color:var(--text-muted)">Nenhuma movimentação solidária.</p>`
                : entries
                    .map(
                      (e) => `
                <div class="ledger-item">
                  <div class="ledger-left">
                    <div class="ledger-ico ${e.type}">${e.type === "in" ? ICONS.arrowDown : ICONS.arrowUp}</div>
                    <div>
                      <div class="ledger-title">${esc(e.reason)}</div>
                      <div class="ledger-date">${esc(e.description)} • ${esc(e.createdAt)}</div>
                    </div>
                  </div>
                  <div class="ledger-amount tabular ${e.type}">
                    ${e.type === "in" ? "+" : "-"}${e.amount} ${e.unit === "fagulha" ? "Fagulha" : "Faísca"}${e.amount > 1 ? "s" : ""}
                  </div>
                </div>`
                    )
                    .join("")
            }
          </div>
        </div>
      `
      }
    `;
  }

  function renderCommunity() {
    const state = Store.getState();
    const user = Store.getCurrentUser();
    const filters = ["Tudo", "Coluna", "Projeto Social", "Agradecimento"];
    const posts = state.communityPosts.filter(
      (p) => ui.communityFilter === "Tudo" || p.category === ui.communityFilter
    );

    return `
      ${renderTopBar(false)}
      <div class="section-pad">
        <div class="section-title-row">
          <h3>Comunidade & Colunas</h3>
          <button class="btn-primary" style="width:auto;padding:7px 11px;font-size:11.5px;display:flex;align-items:center;gap:5px;" data-sheet="new_post">
            ${ICONS.pen} <span>Escrever</span>
          </button>
        </div>
        <p style="font-size:11.5px;color:var(--text-secondary);margin-bottom:10px;">
          Artigos de colunistas, projetos sociais/políticos e agradecimentos da comunidade.
        </p>

        <div class="chips-row" style="margin-bottom:10px;">
          ${filters
            .map(
              (f) => `<button class="chip ${ui.communityFilter === f ? "active" : ""}" data-cfilter="${esc(f)}">${esc(f)}</button>`
            )
            .join("")}
        </div>

        ${posts
          .map(
            (p) => `
          <article class="post-card">
            <div class="post-meta">
              <span><strong>${esc(p.authorName)}</strong> • ${esc(p.authorRole)}</span>
              <span class="pill gray">${esc(p.category)}</span>
            </div>
            <h4>${esc(p.title)}</h4>
            <p class="post-body">${esc(p.body)}</p>
            <div style="font-size:10.5px;color:var(--text-muted);margin-bottom:6px;">
              Publicado ${esc(p.createdAt)} • ${p.comments.length} comentário(s)
            </div>

            <div class="comment-list">
              ${p.comments
                .map(
                  (c) => `
                <div class="comment-item">
                  <strong>${esc(c.authorName)}:</strong> ${esc(c.body)}
                </div>`
                )
                .join("")}
              <form class="comment-form" data-comment-post="${p.id}">
                <input type="text" placeholder="Comentar como ${esc(user.name.split(" ")[0])}..." />
                <button type="submit">Enviar</button>
              </form>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    `;
  }

  function renderOrders() {
    const state = Store.getState();
    const user = Store.getCurrentUser();
    const myOrders = state.orders.filter((o) => o.userId === user.id);

    const statusMap = {
      confirmed: { label: "Confirmado", cls: "blue" },
      preparing: { label: "Em separação", cls: "orange" },
      out_for_delivery: { label: "Saiu p/ entrega", cls: "orange" },
      delivered: { label: "Entregue", cls: "green" },
    };

    return `
      ${renderTopBar(false)}
      <div class="section-pad">
        <div class="section-title-row">
          <h3>Meus Pedidos</h3>
          <span class="pill gray">${esc(user.neighborhood)}</span>
        </div>

        ${
          myOrders.length === 0
            ? `<div class="card-white" style="text-align:center;padding:22px;">
                 <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:10px;">Você ainda não fez pedidos neste ciclo.</p>
                 <button class="btn-primary" data-goto="market">Explorar catálogo</button>
               </div>`
            : myOrders
                .map((o) => {
                  const st = statusMap[o.status] || { label: o.status, cls: "gray" };
                  return `
              <div class="card-white" style="margin-bottom:10px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <strong style="font-size:13px;">Pedido #${esc(o.code)}</strong>
                  <span class="pill ${st.cls}">${esc(st.label)}</span>
                </div>
                <div class="tabular" style="font-size:15px;font-weight:800;color:var(--green-deep);margin-bottom:4px;">
                  ${Store.formatBrl(o.totalBrl || 0)}
                </div>
                <div style="font-size:11.5px;color:var(--text-secondary);margin-bottom:6px;">
                  ${o.items.map((it) => `${it.qty}x ${esc(it.name)}`).join(", ")}
                </div>
                <div style="font-size:11px;color:var(--text-muted);display:flex;justify-content:space-between;gap:8px;">
                  <span>${esc(o.paymentLabel)}</span>
                  <span>${esc(o.createdAt)}</span>
                </div>
              </div>`;
                })
                .join("")
        }
      </div>
    `;
  }

  function renderSheet() {
    const root = document.getElementById("mobile-sheet-root");
    if (!ui.sheet) {
      root.innerHTML = "";
      return;
    }

    const state = Store.getState();
    const user = Store.getCurrentUser();
    let content = "";

    if (ui.sheet.type === "product") {
      const p = state.products.find((pr) => pr.id === ui.sheet.productId);
      if (p) {
        content = `
          <div style="display:flex;gap:12px;align-items:center;margin-bottom:12px;">
            <div style="width:54px;height:54px;border-radius:14px;background:var(--surface-soft);display:grid;place-items:center;font-size:30px;">${esc(p.emoji)}</div>
            <div>
              <span class="pill gray">${esc(p.category)}</span>
              <h3 style="margin-top:4px;font-size:15.5px;">${esc(p.name)}</h3>
              <small style="color:var(--text-muted)">${esc(p.unit)} • Estoque: ${p.stock}</small>
            </div>
          </div>
          <p style="font-size:12.5px;color:var(--text-secondary);line-height:1.45;margin-bottom:14px;">${esc(p.description)}</p>
          <div class="card-white" style="background:var(--surface-soft);margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;font-size:13.5px;">
              <span>Valor principal:</span>
              <strong class="tabular" style="color:var(--green-deep);">${Store.formatBrl(p.priceBrl)}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-secondary);margin-top:4px;">
              <span>Alternativa solidária:</span>
              <span>${p.isBasket ? `${p.priceFagulhas} Fagulha` : `${p.priceFaiscas} Faíscas`}</span>
            </div>
          </div>
          <button class="btn-primary" id="sheet-add-prod" data-id="${p.id}">Adicionar à cesta</button>
        `;
      }
    } else if (ui.sheet.type === "cart") {
      const cartItems = state.cart
        .map((c) => {
          const p = state.products.find((pr) => pr.id === c.productId);
          return p ? { ...p, qty: c.qty } : null;
        })
        .filter(Boolean);

      const totalBrl = cartItems.reduce((s, it) => s + it.priceBrl * it.qty, 0);
      const needFagulhas = cartItems.reduce((s, it) => s + (it.isBasket ? it.priceFagulhas * it.qty : 0), 0);
      const needFaiscas = cartItems.reduce((s, it) => s + (!it.isBasket ? it.priceFaiscas * it.qty : 0), 0);
      const canPayBrl = user.brlBalance >= totalBrl;
      const canPaySolidary = user.fagulhas >= needFagulhas && user.faiscas >= needFaiscas;

      content = `
        <h3 style="font-size:15.5px;margin-bottom:10px;">Resumo da Compra</h3>
        ${
          cartItems.length === 0
            ? `<p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:12px;">Sua cesta está vazia.</p>`
            : `
          <div style="margin-bottom:12px;">
            ${cartItems
              .map(
                (it) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--surface-muted);">
                <div>
                  <div style="font-size:12.5px;font-weight:600;">${esc(it.emoji)} ${esc(it.name)}</div>
                  <div style="font-size:11px;color:var(--text-muted);">
                    <strong style="color:var(--text-primary)">${Store.formatBrl(it.priceBrl)}</strong>
                    • ou ${it.isBasket ? `${it.priceFagulhas} Fagulha` : `${it.priceFaiscas} Faíscas`}
                  </div>
                </div>
                <div style="display:flex;align-items:center;gap:7px;">
                  <button class="btn-secondary" style="padding:4px 9px;" data-cart-dec="${it.id}">-</button>
                  <strong style="font-size:12.5px;">${it.qty}</strong>
                  <button class="btn-secondary" style="padding:4px 9px;" data-cart-inc="${it.id}">+</button>
                </div>
              </div>`
              )
              .join("")}
          </div>

          <div class="card-white" style="background:var(--surface-soft);margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span style="font-size:12px;color:var(--text-secondary);">Total do pedido</span>
              <strong class="tabular" style="font-size:17px;color:var(--green-deep);">${Store.formatBrl(totalBrl)}</strong>
            </div>
            <div style="font-size:11px;color:var(--text-muted);">
              Entrega fixa: ${esc(state.activeCycle.window)} • ${esc(user.address)}
            </div>
          </div>

          <div class="field">
            <label>Forma de pagamento</label>
            <select id="checkout-pay-mode">
              <option value="brl_wallet" ${canPayBrl ? "selected" : "disabled"}>
                Saldo em Reais (${Store.formatBrl(user.brlBalance)}) ${canPayBrl ? "" : "— Saldo insuf."}
              </option>
              <option value="pix" ${!canPayBrl ? "selected" : ""}>PIX Simples (${Store.formatBrl(totalBrl)})</option>
              <option value="solidary" ${canPaySolidary ? "" : "disabled"}>
                Moeda Solidária (${needFagulhas} Fagulha + ${needFaiscas} Faíscas) ${canPaySolidary ? "" : "— Saldo insuf."}
              </option>
              <option value="hybrid">Misto (Moeda Solidária + PIX)</option>
            </select>
          </div>

          <div id="pix-box" class="field" style="${canPayBrl ? "display:none;" : ""}">
            <label>Chave PIX Cultivo</label>
            <input id="checkout-pix-note" type="text" value="cultivo@projetosolidario.org — Comprovante #OK" />
          </div>

          <button class="btn-primary" id="btn-confirm-order">Confirmar Pedido (${Store.formatBrl(totalBrl)})</button>
        `
        }
      `;
    } else if (ui.sheet.type === "deposit_brl") {
      content = `
        <h3 style="font-size:15.5px;margin-bottom:4px;">Adicionar Saldo em Reais</h3>
        <p style="font-size:12px;color:var(--text-secondary);margin-bottom:12px;">
          Recarga via PIX simples para facilitar suas compras no Cultivo.
        </p>
        <div class="field">
          <label>Valor (R$)</label>
          <input id="dep-brl-val" type="number" min="5" step="5" value="50" />
        </div>
        <button class="btn-primary" id="btn-do-deposit">Confirmar PIX de Recarga</button>
      `;
    } else if (ui.sheet.type === "transfer") {
      const others = state.users.filter((u) => u.id !== user.id);
      content = `
        <h3 style="font-size:15.5px;margin-bottom:4px;">Transferir Fagulha ou Faísca</h3>
        <p style="font-size:12px;color:var(--text-secondary);margin-bottom:12px;">
          Saldo solidário: ${user.fagulhas} Fagulha(s) • ${user.faiscas} Faíscas
        </p>
        <div class="field">
          <label>Destinatário</label>
          <select id="tr-to">
            ${others.map((u) => `<option value="${u.id}">${esc(u.name)} (${esc(u.handle)})</option>`).join("")}
          </select>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div class="field">
            <label>Unidade</label>
            <select id="tr-unit">
              <option value="faisca">Faíscas</option>
              <option value="fagulha">Fagulhas</option>
            </select>
          </div>
          <div class="field">
            <label>Quantidade</label>
            <input id="tr-amount" type="number" min="1" value="3" />
          </div>
        </div>
        <div class="field">
          <label>Observação (opcional)</label>
          <input id="tr-note" type="text" placeholder="Ex: Obrigado pela ajuda no mutirão" />
        </div>
        <button class="btn-primary" id="btn-send-transfer">Confirmar transferência</button>
      `;
    } else if (ui.sheet.type === "how_to_earn") {
      content = `
        <h3 style="font-size:15.5px;margin-bottom:10px;">Como funciona a Fagulha e a Faísca</h3>
        <div class="card-white" style="background:var(--surface-soft);margin-bottom:10px;">
          <strong style="font-size:12.5px;">1 Fagulha = 1 Cesta Agroecológica (10 itens)</strong>
          <p style="font-size:12px;color:var(--text-secondary);margin-top:4px;">
            As Faíscas são usadas nos itens avulsos (ex.: Alface = 2, Cheiro-verde = 1, Banana = 5, Mamão = 2).
          </p>
        </div>
        <ul style="font-size:12px;color:var(--text-secondary);padding-left:18px;line-height:1.65;margin-bottom:14px;">
          <li><strong>Trabalho voluntário:</strong> mutirões no campo, triagem e entregas.</li>
          <li><strong>Compra direta:</strong> aquisição de cotas no projeto.</li>
          <li><strong>Reconhecimento:</strong> bônus atribuído pela coordenação.</li>
          <li><strong>Transferência:</strong> envio direto entre participantes pelo app.</li>
        </ul>
        <button class="btn-primary" id="btn-close-sheet">Fechar</button>
      `;
    } else if (ui.sheet.type === "notifications") {
      const myNotifs = state.notifications.filter((n) => n.userId === user.id);
      content = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="font-size:15.5px;">Notificações</h3>
          <button class="link-action" id="btn-mark-read">Marcar lidas</button>
        </div>
        ${
          myNotifs.length === 0
            ? `<p style="font-size:12.5px;color:var(--text-muted);">Sem notificações no momento.</p>`
            : myNotifs
                .map(
                  (n) => `
              <div class="card-white" style="margin-bottom:8px;${n.read ? "opacity:0.75;" : "border-left:3px solid var(--green-main);"}">
                <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-muted);margin-bottom:2px;">
                  <strong style="color:var(--text-primary);font-size:12.5px;">${esc(n.title)}</strong>
                  <span>${esc(n.createdAt)}</span>
                </div>
                <p style="font-size:12px;color:var(--text-secondary);">${esc(n.body)}</p>
              </div>`
                )
                .join("")
        }
      `;
    } else if (ui.sheet.type === "profile") {
      content = `
        <h3 style="font-size:15.5px;margin-bottom:4px;">Perfil, Acesso e Cadastro</h3>
        <p style="font-size:11.5px;color:var(--text-secondary);margin-bottom:10px;">
          Nível atual: <span class="pill green">${esc(Store.ROLE_LABELS[user.role] || user.role)}</span>
        </p>

        <div class="field">
          <label>Alternar conta (testar níveis de acesso)</label>
          <select id="prof-switch-user">
            ${state.users
              .map(
                (u) =>
                  `<option value="${u.id}" ${u.id === user.id ? "selected" : ""}>${esc(u.name)} — ${esc(
                    Store.ROLE_LABELS[u.role] || u.role
                  )}</option>`
              )
              .join("")}
          </select>
        </div>

        <div class="field">
          <label>E-mail cadastrado</label>
          <input id="prof-email" type="email" value="${esc(user.email)}" />
        </div>
        <div class="field">
          <label>Endereço na cidade</label>
          <input id="prof-address" type="text" value="${esc(user.address)}" />
        </div>
        <div class="field" style="display:flex;align-items:center;gap:8px;">
          <input id="prof-notif" type="checkbox" style="width:auto;" ${user.notificationsEnabled ? "checked" : ""} />
          <label for="prof-notif" style="margin:0;">Receber notificações de pedidos e colheitas</label>
        </div>
        <button class="btn-primary" id="btn-save-profile" style="margin-bottom:14px;">Salvar alterações</button>

        <div style="border-top:1px solid var(--border-light);padding-top:12px;">
          <h4 style="font-size:13px;margin-bottom:8px;">Novo Cadastro de Cliente</h4>
          <div class="field">
            <label>Nome completo</label>
            <input id="reg-name" type="text" placeholder="Ex: Beatriz Santos" />
          </div>
          <div class="field">
            <label>E-mail</label>
            <input id="reg-email" type="email" placeholder="beatriz@email.com" />
          </div>
          <div class="field">
            <label>Bairro e endereço</label>
            <input id="reg-addr" type="text" placeholder="Rua das Flores, 80 - Centro" />
          </div>
          <button class="btn-secondary" style="width:100%;" id="btn-register-client">Criar conta de cliente</button>
        </div>
      `;
    } else if (ui.sheet.type === "new_post") {
      const canColumn = ["columnist", "admin"].includes(user.role);
      content = `
        <h3 style="font-size:15.5px;margin-bottom:4px;">Publicar na Comunidade</h3>
        <p style="font-size:11.5px;color:var(--text-secondary);margin-bottom:10px;">
          ${
            canColumn
              ? "Seu acesso de Colunista permite publicar artigos, projetos sociais e agradecimentos."
              : "Seu nível é Cliente: você pode enviar Agradecimentos (troque para João Pereira no perfil ou libere Colunista no Painel Web para colunas)."
          }
        </p>
        <div class="field">
          <label>Categoria</label>
          <select id="post-cat">
            <option value="Agradecimento">Agradecimento</option>
            <option value="Coluna" ${canColumn ? "" : "disabled"}>Coluna (Requer nível Colunista)</option>
            <option value="Projeto Social" ${canColumn ? "" : "disabled"}>Projeto Social / Político (Requer Colunista)</option>
          </select>
        </div>
        <div class="field">
          <label>Título</label>
          <input id="post-title" type="text" placeholder="Assunto da publicação" />
        </div>
        <div class="field">
          <label>Texto</label>
          <textarea id="post-body" rows="4" placeholder="Compartilhe uma ideia, projeto ou agradecimento..."></textarea>
        </div>
        <button class="btn-primary" id="btn-publish-post">Publicar agora</button>
      `;
    }

    root.innerHTML = `
      <div class="sheet-backdrop" id="sheet-backdrop">
        <div class="sheet-panel">
          <div class="sheet-handle"></div>
          ${content}
        </div>
      </div>
    `;

    root.querySelector("#sheet-backdrop").onclick = (e) => {
      if (e.target.id === "sheet-backdrop") {
        ui.sheet = null;
        renderSheet();
      }
    };

    const closeBtn = root.querySelector("#btn-close-sheet");
    if (closeBtn) closeBtn.onclick = () => { ui.sheet = null; renderSheet(); };

    const addBtn = root.querySelector("#sheet-add-prod");
    if (addBtn) {
      addBtn.onclick = () => {
        Store.addToCart(addBtn.dataset.id);
        ui.sheet = null;
        renderMobile();
      };
    }

    root.querySelectorAll("[data-cart-inc]").forEach((b) => {
      b.onclick = () => { Store.updateCartQty(b.dataset.cartInc, 1); renderSheet(); };
    });
    root.querySelectorAll("[data-cart-dec]").forEach((b) => {
      b.onclick = () => { Store.updateCartQty(b.dataset.cartDec, -1); renderSheet(); };
    });

    const paySelect = root.querySelector("#checkout-pay-mode");
    const pixBox = root.querySelector("#pix-box");
    if (paySelect && pixBox) {
      paySelect.onchange = () => {
        pixBox.style.display = paySelect.value === "brl_wallet" || paySelect.value === "solidary" ? "none" : "block";
      };
    }

    const confirmBtn = root.querySelector("#btn-confirm-order");
    if (confirmBtn) {
      confirmBtn.onclick = () => {
        const mode = paySelect.value;
        const cartItems = state.cart
          .map((c) => {
            const p = state.products.find((pr) => pr.id === c.productId);
            return p ? { ...p, qty: c.qty } : null;
          })
          .filter(Boolean);
        const needFagulhas = cartItems.reduce((s, it) => s + (it.isBasket ? it.priceFagulhas * it.qty : 0), 0);
        const needFaiscas = cartItems.reduce((s, it) => s + (!it.isBasket ? it.priceFaiscas * it.qty : 0), 0);

        let useFagulhas = 0;
        let useFaiscas = 0;
        if (mode === "solidary") {
          useFagulhas = needFagulhas;
          useFaiscas = needFaiscas;
        } else if (mode === "hybrid") {
          useFagulhas = Math.min(user.fagulhas, needFagulhas);
          useFaiscas = Math.min(user.faiscas, needFaiscas);
        }

        const res = Store.placeOrder({
          payMode: mode,
          useFagulhas,
          useFaiscas,
          pixNote: root.querySelector("#checkout-pix-note")?.value,
        });
        if (!res.ok) {
          Store.showToast(res.error);
          return;
        }
        ui.sheet = null;
        ui.tab = "orders";
        renderMobile();
      };
    }

    const depBtn = root.querySelector("#btn-do-deposit");
    if (depBtn) {
      depBtn.onclick = () => {
        const res = Store.depositBrl(root.querySelector("#dep-brl-val").value);
        if (!res.ok) { Store.showToast(res.error); return; }
        ui.sheet = null;
        renderMobile();
      };
    }

    const sendTrBtn = root.querySelector("#btn-send-transfer");
    if (sendTrBtn) {
      sendTrBtn.onclick = () => {
        const res = Store.transferCurrency({
          toUserId: root.querySelector("#tr-to").value,
          unit: root.querySelector("#tr-unit").value,
          amount: root.querySelector("#tr-amount").value,
          note: root.querySelector("#tr-note").value,
        });
        if (!res.ok) { Store.showToast(res.error); return; }
        ui.sheet = null;
        renderMobile();
      };
    }

    const markReadBtn = root.querySelector("#btn-mark-read");
    if (markReadBtn) {
      markReadBtn.onclick = () => {
        Store.markAllNotificationsRead();
        renderSheet();
      };
    }

    const switchUserSel = root.querySelector("#prof-switch-user");
    if (switchUserSel) {
      switchUserSel.onchange = (e) => {
        Store.switchCurrentUser(e.target.value);
        renderSheet();
      };
    }

    const saveProfBtn = root.querySelector("#btn-save-profile");
    if (saveProfBtn) {
      saveProfBtn.onclick = () => {
        Store.updateCurrentProfile({
          email: root.querySelector("#prof-email").value,
          address: root.querySelector("#prof-address").value,
          notificationsEnabled: root.querySelector("#prof-notif").checked,
        });
        ui.sheet = null;
        renderMobile();
      };
    }

    const regBtn = root.querySelector("#btn-register-client");
    if (regBtn) {
      regBtn.onclick = () => {
        const res = Store.registerCustomer({
          name: root.querySelector("#reg-name").value,
          email: root.querySelector("#reg-email").value,
          address: root.querySelector("#reg-addr").value,
          notificationsEnabled: true,
        });
        if (!res.ok) { Store.showToast(res.error); return; }
        ui.sheet = null;
        renderMobile();
      };
    }

    const pubBtn = root.querySelector("#btn-publish-post");
    if (pubBtn) {
      pubBtn.onclick = () => {
        const res = Store.addCommunityPost({
          category: root.querySelector("#post-cat").value,
          title: root.querySelector("#post-title").value,
          body: root.querySelector("#post-body").value,
        });
        if (!res.ok) { Store.showToast(res.error); return; }
        ui.sheet = null;
        renderMobile();
      };
    }
  }

  function bindScreenEvents() {
    const screen = document.getElementById("mobile-screen");
    const eyeBtn = screen.querySelector("#btn-toggle-eye");
    if (eyeBtn) eyeBtn.onclick = () => { ui.hideBalances = !ui.hideBalances; renderMobile(); };

    const cartBtn = screen.querySelector("#btn-open-cart");
    if (cartBtn) cartBtn.onclick = () => { ui.sheet = { type: "cart" }; renderSheet(); };

    screen.querySelectorAll("[data-goto]").forEach((el) => {
      el.onclick = () => { ui.tab = el.dataset.goto; renderMobile(); };
    });

    screen.querySelectorAll("[data-goto-cat]").forEach((el) => {
      el.onclick = () => {
        ui.tab = "market";
        ui.category = el.dataset.gotoCat;
        renderMobile();
      };
    });

    screen.querySelectorAll("[data-wtab]").forEach((el) => {
      el.onclick = () => { ui.walletSubTab = el.dataset.wtab; renderMobile(); };
    });

    screen.querySelectorAll("[data-sheet]").forEach((el) => {
      el.onclick = () => { ui.sheet = { type: el.dataset.sheet }; renderSheet(); };
    });

    screen.querySelectorAll("[data-quick-add]").forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        Store.addToCart(el.dataset.quickAdd);
      };
    });

    screen.querySelectorAll("[data-open-product]").forEach((el) => {
      el.onclick = () => {
        ui.sheet = { type: "product", productId: el.dataset.openProduct };
        renderSheet();
      };
    });

    const search = screen.querySelector("#mobile-search");
    if (search) {
      search.oninput = (e) => {
        ui.search = e.target.value;
        renderMobile();
        const refocused = document.getElementById("mobile-search");
        if (refocused) {
          refocused.focus();
          refocused.setSelectionRange(ui.search.length, ui.search.length);
        }
      };
    }

    screen.querySelectorAll("[data-cat]").forEach((el) => {
      el.onclick = () => { ui.category = el.dataset.cat; renderMobile(); };
    });

    screen.querySelectorAll("[data-lfilter]").forEach((el) => {
      el.onclick = () => { ui.ledgerFilter = el.dataset.lfilter; renderMobile(); };
    });

    screen.querySelectorAll("[data-cfilter]").forEach((el) => {
      el.onclick = () => { ui.communityFilter = el.dataset.cfilter; renderMobile(); };
    });

    screen.querySelectorAll("[data-comment-post]").forEach((form) => {
      form.onsubmit = (e) => {
        e.preventDefault();
        const input = form.querySelector("input");
        if (!input.value.trim()) return;
        Store.addComment(form.dataset.commentPost, input.value);
      };
    });
  }

  function renderMobile() {
    const screen = document.getElementById("mobile-screen");
    if (!screen) return;

    if (ui.tab === "home") screen.innerHTML = renderHome();
    else if (ui.tab === "market") screen.innerHTML = renderMarket();
    else if (ui.tab === "wallet") screen.innerHTML = renderWallet();
    else if (ui.tab === "community") screen.innerHTML = renderCommunity();
    else if (ui.tab === "orders") screen.innerHTML = renderOrders();

    renderNav();
    bindScreenEvents();
    if (ui.sheet) renderSheet();
  }

  window.renderCultivoMobile = renderMobile;
})();
