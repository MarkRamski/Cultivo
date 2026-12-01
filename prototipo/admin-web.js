// Protótipo do Painel Administrativo Web — Gestão, Acessos, Comunidade e Rotas
(function () {
  const Store = window.CultivoStore;

  const ADM_ICONS = {
    overview: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>',
    products: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/></svg>',
    orders: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/></svg>',
    wallet: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>',
    users: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    routes: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/></svg>',
  };

  const adminUi = {
    tab: "overview", // overview | products | orders | fagulha | community | routes
    selectedRouteId: "r_1",
    showNewProductModal: false,
  };

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderAdminNav() {
    const nav = document.getElementById("admin-nav");
    const items = [
      { id: "overview", icon: ADM_ICONS.overview, label: "Visão Geral" },
      { id: "products", icon: ADM_ICONS.products, label: "Produtos & Colheita" },
      { id: "orders", icon: ADM_ICONS.orders, label: "Pedidos & Separação" },
      { id: "fagulha", icon: ADM_ICONS.wallet, label: "Carteiras & Fagulha" },
      { id: "community", icon: ADM_ICONS.users, label: "Acessos & Comunidade" },
      { id: "routes", icon: ADM_ICONS.routes, label: "Rotas & Entregador" },
    ];
    nav.innerHTML = items
      .map(
        (it) => `
      <button class="admin-nav-btn ${adminUi.tab === it.id ? "active" : ""}" data-atab="${it.id}">
        <span class="svg-ico">${it.icon}</span>
        <span>${it.label}</span>
      </button>`
      )
      .join("");

    nav.querySelectorAll("[data-atab]").forEach((btn) => {
      btn.onclick = () => {
        adminUi.tab = btn.dataset.atab;
        renderAdmin();
      };
    });
  }

  function renderOverview() {
    const state = Store.getState();
    const totalBrlOrders = state.orders.reduce((s, o) => s + (o.totalBrl || 0), 0);
    const totalFagulhas = state.users.reduce((s, u) => s + u.fagulhas, 0);
    const totalFaiscas = state.users.reduce((s, u) => s + u.faiscas, 0);
    const pendingOrders = state.orders.filter((o) => o.status !== "delivered").length;

    return `
      <div class="admin-header">
        <div>
          <h1>Visão Geral — Projeto Cultivo</h1>
          <p>${esc(state.activeCycle.title)} • Operação única da cidade</p>
        </div>
        <span class="pill green">Vendedor Único</span>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <span>Volume de pedidos (R$)</span>
          <strong class="tabular">${Store.formatBrl(totalBrlOrders)}</strong>
          <small>${state.orders.length} pedido(s) registrados</small>
        </div>
        <div class="kpi-card">
          <span>Pedidos em aberto</span>
          <strong class="tabular">${pendingOrders}</strong>
          <small>${state.products.filter((p) => p.available).length} produtos ativos</small>
        </div>
        <div class="kpi-card">
          <span>Moeda solidária ativa</span>
          <strong class="tabular">${totalFagulhas} Fagulhas</strong>
          <small>${totalFaiscas} Faíscas em circulação</small>
        </div>
        <div class="kpi-card">
          <span>Contas e Colunistas</span>
          <strong class="tabular">${state.users.length} cadastros</strong>
          <small>${state.communityPosts.length} publicações na comunidade</small>
        </div>
      </div>

      <div class="two-col">
        <div class="table-card">
          <div style="padding:13px 16px;border-bottom:1px solid var(--border-light);display:flex;justify-content:space-between;align-items:center;">
            <strong>Últimos Pedidos</strong>
            <button class="link-action" data-go-atab="orders">Gerenciar ›</button>
          </div>
          <table class="data-table">
            <thead>
              <tr><th>Código</th><th>Cliente</th><th>Valor</th><th>Status</th></tr>
            </thead>
            <tbody>
              ${state.orders
                .slice(0, 5)
                .map(
                  (o) => `
                <tr>
                  <td><strong>#${esc(o.code)}</strong></td>
                  <td>${esc(o.customerName)}<br><small style="color:var(--text-muted)">${esc(o.neighborhood)}</small></td>
                  <td class="tabular"><strong>${Store.formatBrl(o.totalBrl || 0)}</strong></td>
                  <td><span class="pill ${o.status === "delivered" ? "green" : "orange"}">${esc(o.status)}</span></td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>

        <div class="table-card">
          <div style="padding:13px 16px;border-bottom:1px solid var(--border-light);display:flex;justify-content:space-between;align-items:center;">
            <strong>Carteiras (R$ e Solidária)</strong>
            <button class="link-action" data-go-atab="fagulha">Emitir moedas ›</button>
          </div>
          <table class="data-table">
            <thead>
              <tr><th>Participante</th><th>Reais (R$)</th><th>Solidária</th></tr>
            </thead>
            <tbody>
              ${state.users
                .map(
                  (u) => `
                <tr>
                  <td><strong>${esc(u.name)}</strong><br><small style="color:var(--text-muted)">${esc(Store.ROLE_LABELS[u.role] || u.role)}</small></td>
                  <td class="tabular"><strong>${Store.formatBrl(u.brlBalance)}</strong></td>
                  <td class="tabular" style="color:var(--text-secondary)">${u.fagulhas} Fag. • ${u.faiscas} Faíscas</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderProducts() {
    const state = Store.getState();
    return `
      <div class="admin-header">
        <div>
          <h1>Produtos & Colheita</h1>
          <p>Preços principais em Reais (R$) com alternativa em Faíscas/Fagulha.</p>
        </div>
        <button class="btn-primary" style="width:auto;" id="btn-open-new-prod">+ Novo Produto</button>
      </div>

      <div class="table-card">
        <table class="data-table">
          <thead>
            <tr>
              <th>Produto</th>
              <th>Categoria</th>
              <th>Valor (R$)</th>
              <th>Moeda Solidária</th>
              <th>Estoque</th>
              <th>App</th>
            </tr>
          </thead>
          <tbody>
            ${state.products
              .map(
                (p) => `
              <tr>
                <td><strong>${esc(p.emoji)} ${esc(p.name)}</strong><br><small style="color:var(--text-muted)">${esc(p.unit)}</small></td>
                <td><span class="pill gray">${esc(p.category)}</span></td>
                <td class="tabular"><strong>${Store.formatBrl(p.priceBrl)}</strong></td>
                <td style="color:var(--text-secondary)">${p.isBasket ? `${p.priceFagulhas} Fagulha` : `${p.priceFaiscas} Faíscas`}</td>
                <td class="tabular">${p.stock}</td>
                <td>
                  <button class="pill ${p.available ? "green" : "gray"}" data-toggle-prod="${p.id}">
                    ${p.available ? "Visível" : "Pausado"}
                  </button>
                </td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderOrders() {
    const state = Store.getState();
    const harvestTotals = {};
    state.orders
      .filter((o) => o.status !== "delivered")
      .forEach((o) => {
        o.items.forEach((it) => {
          harvestTotals[it.name] = (harvestTotals[it.name] || 0) + it.qty;
        });
      });

    return `
      <div class="admin-header">
        <div>
          <h1>Pedidos & Separação</h1>
          <p>Consolidado para colheita no campo e atualização de pedidos com notificação automática.</p>
        </div>
      </div>

      <div class="card-white" style="margin-bottom:16px;">
        <h3 style="font-size:13.5px;margin-bottom:8px;">Consolidado para Colheita / Separação (Pedidos Abertos)</h3>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${
            Object.keys(harvestTotals).length === 0
              ? `<span style="font-size:12px;color:var(--text-muted)">Todos os pedidos já foram entregues.</span>`
              : Object.entries(harvestTotals)
                  .map(([name, qty]) => `<span class="pill green"><strong>${qty}x</strong> ${esc(name)}</span>`)
                  .join("")
          }
        </div>
      </div>

      <div class="table-card">
        <table class="data-table">
          <thead>
            <tr>
              <th>Pedido</th>
              <th>Cliente / Bairro</th>
              <th>Itens</th>
              <th>Valor e Pagamento</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            ${state.orders
              .map(
                (o) => `
              <tr>
                <td><strong>#${esc(o.code)}</strong><br><small style="color:var(--text-muted)">${esc(o.createdAt)}</small></td>
                <td><strong>${esc(o.customerName)}</strong><br><small style="color:var(--text-muted)">${esc(o.neighborhood)}</small></td>
                <td style="font-size:12px;">${o.items.map((it) => `${it.qty}x ${esc(it.name)}`).join("<br>")}</td>
                <td style="font-size:12px;">
                  <strong class="tabular">${Store.formatBrl(o.totalBrl || 0)}</strong><br>
                  <small style="color:var(--text-muted)">${esc(o.paymentLabel)}</small>
                </td>
                <td>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <span class="pill ${o.status === "delivered" ? "green" : "orange"}">${esc(o.status)}</span>
                    ${
                      o.status === "confirmed"
                        ? `<button class="btn-secondary" style="padding:4px 9px;font-size:11px;" data-adv-order="${o.id}" data-next="preparing">Separar</button>`
                        : ""
                    }
                    ${
                      o.status === "preparing"
                        ? `<button class="btn-secondary" style="padding:4px 9px;font-size:11px;" data-adv-order="${o.id}" data-next="out_for_delivery">Saiu p/ entrega</button>`
                        : ""
                    }
                    ${
                      o.status === "out_for_delivery"
                        ? `<button class="btn-secondary" style="padding:4px 9px;font-size:11px;" data-adv-order="${o.id}" data-next="delivered">Entregue</button>`
                        : ""
                    }
                  </div>
                </td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderFagulha() {
    const state = Store.getState();
    return `
      <div class="admin-header">
        <div>
          <h1>Carteiras & Moeda Solidária</h1>
          <p>Credite Fagulhas ou Faíscas por trabalho voluntário, compra direta ou reconhecimento.</p>
        </div>
      </div>

      <div class="two-col">
        <div class="card-white">
          <h3 style="font-size:14.5px;margin-bottom:12px;">Emitir Crédito Solidário</h3>
          <div class="field">
            <label>Participante</label>
            <select id="adm-issue-user">
              ${state.users.map((u) => `<option value="${u.id}">${esc(u.name)} (${esc(u.handle)})</option>`).join("")}
            </select>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div class="field">
              <label>Unidade</label>
              <select id="adm-issue-unit">
                <option value="fagulha">Fagulha (Cesta 10 itens)</option>
                <option value="faisca">Faísca (Itens avulsos)</option>
              </select>
            </div>
            <div class="field">
              <label>Quantidade</label>
              <input id="adm-issue-amount" type="number" min="1" value="1" />
            </div>
          </div>
          <div class="field">
            <label>Origem / Motivo</label>
            <select id="adm-issue-reason">
              <option value="Trabalho voluntário">Trabalho voluntário</option>
              <option value="Reconhecimento">Reconhecimento comunitário</option>
              <option value="Compra direta">Compra direta</option>
            </select>
          </div>
          <div class="field">
            <label>Descrição no extrato</label>
            <input id="adm-issue-desc" type="text" placeholder="Ex: Mutirão de sábado na horta" />
          </div>
          <button class="btn-primary" id="btn-adm-issue">Creditar agora (atualiza o App ao vivo)</button>
        </div>

        <div class="table-card">
          <div style="padding:13px 16px;border-bottom:1px solid var(--border-light);">
            <strong>Saldos dos Participantes</strong>
          </div>
          <table class="data-table">
            <thead>
              <tr><th>Nome</th><th>Reais (R$)</th><th>Fagulhas</th><th>Faíscas</th></tr>
            </thead>
            <tbody>
              ${state.users
                .map(
                  (u) => `
                <tr>
                  <td><strong>${esc(u.name)}</strong><br><small style="color:var(--text-muted)">${esc(u.email)}</small></td>
                  <td class="tabular"><strong>${Store.formatBrl(u.brlBalance)}</strong></td>
                  <td class="tabular">${u.fagulhas}</td>
                  <td class="tabular">${u.faiscas}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderCommunityAdmin() {
    const state = Store.getState();
    return `
      <div class="admin-header">
        <div>
          <h1>Níveis de Acesso & Comunidade</h1>
          <p>Gerencie cadastros por e-mail, permissões de Colunista/Entregador e publicações.</p>
        </div>
      </div>

      <div class="table-card" style="margin-bottom:16px;">
        <div style="padding:13px 16px;border-bottom:1px solid var(--border-light);">
          <strong>Usuários Cadastrados e Níveis de Acesso</strong>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Nome / E-mail</th>
              <th>Bairro</th>
              <th>Notificações</th>
              <th>Nível de Acesso</th>
            </tr>
          </thead>
          <tbody>
            ${state.users
              .map(
                (u) => `
              <tr>
                <td><strong>${esc(u.name)}</strong> (${esc(u.handle)})<br><small style="color:var(--text-muted)">${esc(u.email)}</small></td>
                <td>${esc(u.neighborhood)}</td>
                <td><span class="pill ${u.notificationsEnabled ? "green" : "gray"}">${u.notificationsEnabled ? "Ativas" : "Desativadas"}</span></td>
                <td>
                  <select data-role-user="${u.id}" style="padding:5px 8px;border-radius:8px;border:1px solid var(--border-light);font-size:12px;">
                    ${Object.entries(Store.ROLE_LABELS)
                      .map(([k, lbl]) => `<option value="${k}" ${u.role === k ? "selected" : ""}>${esc(lbl)}</option>`)
                      .join("")}
                  </select>
                </td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>

      <div class="table-card">
        <div style="padding:13px 16px;border-bottom:1px solid var(--border-light);">
          <strong>Publicações na Aba Comunidade (${state.communityPosts.length})</strong>
        </div>
        <table class="data-table">
          <thead>
            <tr><th>Título</th><th>Autor</th><th>Categoria</th><th>Comentários</th></tr>
          </thead>
          <tbody>
            ${state.communityPosts
              .map(
                (p) => `
              <tr>
                <td><strong>${esc(p.title)}</strong><br><small style="color:var(--text-muted)">${esc(p.createdAt)}</small></td>
                <td>${esc(p.authorName)} (${esc(p.authorRole)})</td>
                <td><span class="pill gray">${esc(p.category)}</span></td>
                <td class="tabular">${p.comments.length}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderRoutes() {
    const state = Store.getState();
    const activeRoute = state.routes.find((r) => r.id === adminUi.selectedRouteId) || state.routes[0];
    const unassigned = state.orders.filter((o) => !o.routeId && o.status !== "delivered");

    const stops = activeRoute
      ? activeRoute.stopOrderIds
          .map((oid) => state.orders.find((o) => o.id === oid))
          .filter(Boolean)
      : [];

    return `
      <div class="admin-header">
        <div>
          <h1>Montagem de Rotas & Visão do Entregador</h1>
          <p>Agrupe entregas por bairro da cidade, ordene as paradas e envie para o entregador.</p>
        </div>
        <button class="btn-secondary" id="btn-new-route">+ Nova Rota</button>
      </div>

      <div class="two-col">
        <div>
          <div class="card-white" style="margin-bottom:14px;">
            <h3 style="font-size:14px;margin-bottom:10px;">Pedidos sem Rota (${unassigned.length})</h3>
            ${
              unassigned.length === 0
                ? `<p style="font-size:12px;color:var(--text-muted)">Todos os pedidos abertos já estão em uma rota.</p>`
                : unassigned
                    .map(
                      (o) => `
                <div class="route-stop-card">
                  <div>
                    <strong style="font-size:12.5px;">#${esc(o.code)} • ${esc(o.neighborhood)}</strong>
                    <div style="font-size:11.5px;color:var(--text-secondary)">${esc(o.customerName)} — ${esc(o.address)}</div>
                  </div>
                  ${
                    activeRoute
                      ? `<button class="btn-secondary" style="font-size:11.5px;" data-add-to-route="${o.id}">+ Incluir</button>`
                      : ""
                  }
                </div>`
                    )
                    .join("")
            }
          </div>

          <div class="card-white">
            <div class="field">
              <label>Rota Selecionada</label>
              <select id="select-route">
                ${state.routes
                  .map(
                    (r) =>
                      `<option value="${r.id}" ${activeRoute && r.id === activeRoute.id ? "selected" : ""}>${esc(r.title)}</option>`
                  )
                  .join("")}
              </select>
            </div>
            <p style="font-size:12px;color:var(--text-secondary);">
              Entregador: <strong>${activeRoute ? esc(activeRoute.driver) : "-"}</strong> • ${stops.length} parada(s)
            </p>
          </div>
        </div>

        <div class="card-white">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <h3 style="font-size:14.5px;">Modo Entregador — Ordem das Paradas</h3>
            <span class="pill blue">${stops.length} paradas</span>
          </div>

          ${
            stops.length === 0
              ? `<p style="font-size:12px;color:var(--text-muted)">Inclua pedidos à esquerda para montar o roteiro.</p>`
              : stops
                  .map(
                    (o, idx) => `
              <div class="route-stop-card">
                <div style="display:flex;gap:10px;align-items:flex-start;">
                  <div class="stop-num">${idx + 1}</div>
                  <div>
                    <strong style="font-size:12.5px;">${esc(o.customerName)} (#${esc(o.code)})</strong>
                    <div style="font-size:11.5px;color:var(--text-secondary)">${esc(o.address)}</div>
                    <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">
                      ${o.items.map((it) => `${it.qty}x ${esc(it.name)}`).join(", ")}
                    </div>
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end;">
                  <div style="display:flex;gap:4px;">
                    <button class="btn-secondary" style="padding:3px 7px;" data-move-stop="${idx}" data-delta="-1">↑</button>
                    <button class="btn-secondary" style="padding:3px 7px;" data-move-stop="${idx}" data-delta="1">↓</button>
                  </div>
                  <div style="display:flex;gap:4px;margin-top:4px;">
                    <a
                      class="pill blue"
                      style="text-decoration:none;"
                      target="_blank"
                      rel="noopener"
                      href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.address)}"
                    >Maps ↗</a>
                    ${
                      o.status === "delivered"
                        ? `<span class="pill green">Entregue</span>`
                        : `<button class="pill green" data-adv-order="${o.id}" data-next="delivered">Entregar</button>`
                    }
                  </div>
                </div>
              </div>`
                  )
                  .join("")
          }
        </div>
      </div>
    `;
  }

  function renderNewProductModal() {
    const root = document.getElementById("admin-modal-root");
    if (!adminUi.showNewProductModal) {
      root.innerHTML = "";
      return;
    }

    root.innerHTML = `
      <div class="modal-backdrop" id="adm-modal-bg">
        <div class="modal-box">
          <h3 style="margin-bottom:12px;">Cadastrar Produto Agroecológico</h3>
          <div class="field">
            <label>Nome do produto</label>
            <input id="np-name" type="text" placeholder="Ex: Tomate Cereja Orgânico" />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div class="field">
              <label>Categoria</label>
              <select id="np-cat">
                <option value="Hortaliças">Hortaliças</option>
                <option value="Frutas">Frutas</option>
                <option value="Leguminosas">Leguminosas</option>
              </select>
            </div>
            <div class="field">
              <label>Ícone do alimento</label>
              <input id="np-emoji" type="text" value="🍅" />
            </div>
          </div>
          <div class="field">
            <label>Unidade de venda</label>
            <input id="np-unit" type="text" value="500 g" />
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;">
            <div class="field">
              <label>Valor (R$)</label>
              <input id="np-brl" type="number" step="0.5" value="7.5" />
            </div>
            <div class="field">
              <label>Faíscas (alt.)</label>
              <input id="np-faiscas" type="number" min="1" value="3" />
            </div>
            <div class="field">
              <label>Estoque</label>
              <input id="np-stock" type="number" min="1" value="20" />
            </div>
          </div>
          <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;">
            <button class="btn-secondary" id="np-cancel">Cancelar</button>
            <button class="btn-primary" style="width:auto;" id="np-save">Salvar Produto</button>
          </div>
        </div>
      </div>
    `;

    root.querySelector("#adm-modal-bg").onclick = (e) => {
      if (e.target.id === "adm-modal-bg") {
        adminUi.showNewProductModal = false;
        renderNewProductModal();
      }
    };
    root.querySelector("#np-cancel").onclick = () => {
      adminUi.showNewProductModal = false;
      renderNewProductModal();
    };
    root.querySelector("#np-save").onclick = () => {
      const name = root.querySelector("#np-name").value.trim();
      if (!name) {
        Store.showToast("Informe o nome do produto.");
        return;
      }
      Store.createProduct({
        name,
        category: root.querySelector("#np-cat").value,
        emoji: root.querySelector("#np-emoji").value.trim() || "🥬",
        unit: root.querySelector("#np-unit").value.trim() || "1 unidade",
        priceFaiscas: root.querySelector("#np-faiscas").value,
        priceBrl: root.querySelector("#np-brl").value,
        stock: root.querySelector("#np-stock").value,
      });
      adminUi.showNewProductModal = false;
      renderNewProductModal();
    };
  }

  function bindAdminEvents() {
    const content = document.getElementById("admin-content");

    content.querySelectorAll("[data-go-atab]").forEach((b) => {
      b.onclick = () => { adminUi.tab = b.dataset.goAtab; renderAdmin(); };
    });

    const newProdBtn = content.querySelector("#btn-open-new-prod");
    if (newProdBtn) {
      newProdBtn.onclick = () => { adminUi.showNewProductModal = true; renderNewProductModal(); };
    }

    content.querySelectorAll("[data-toggle-prod]").forEach((b) => {
      b.onclick = () => Store.toggleProductAvailable(b.dataset.toggleProd);
    });

    content.querySelectorAll("[data-adv-order]").forEach((b) => {
      b.onclick = () => Store.advanceOrderStatus(b.dataset.advOrder, b.dataset.next);
    });

    const issueBtn = content.querySelector("#btn-adm-issue");
    if (issueBtn) {
      issueBtn.onclick = () => {
        Store.issueCurrency({
          userId: content.querySelector("#adm-issue-user").value,
          unit: content.querySelector("#adm-issue-unit").value,
          amount: content.querySelector("#adm-issue-amount").value,
          reason: content.querySelector("#adm-issue-reason").value,
          description: content.querySelector("#adm-issue-desc").value.trim(),
        });
      };
    }

    content.querySelectorAll("[data-role-user]").forEach((sel) => {
      sel.onchange = (e) => Store.setUserRole(sel.dataset.roleUser, e.target.value);
    });

    const selectRoute = content.querySelector("#select-route");
    if (selectRoute) {
      selectRoute.onchange = (e) => {
        adminUi.selectedRouteId = e.target.value;
        renderAdmin();
      };
    }

    const newRouteBtn = content.querySelector("#btn-new-route");
    if (newRouteBtn) {
      newRouteBtn.onclick = () => {
        const count = Store.getState().routes.length + 1;
        adminUi.selectedRouteId = Store.createRoute({
          title: `Rota #${count} — Bairros Adicionais`,
          driver: "Entregador Voluntário",
        });
        renderAdmin();
      };
    }

    content.querySelectorAll("[data-add-to-route]").forEach((b) => {
      b.onclick = () => Store.addOrderToRoute(b.dataset.addToRoute, adminUi.selectedRouteId);
    });

    content.querySelectorAll("[data-move-stop]").forEach((b) => {
      b.onclick = () =>
        Store.moveStopInRoute(adminUi.selectedRouteId, Number(b.dataset.moveStop), Number(b.dataset.delta));
    });
  }

  function renderAdmin() {
    const content = document.getElementById("admin-content");
    if (!content) return;

    if (adminUi.tab === "overview") content.innerHTML = renderOverview();
    else if (adminUi.tab === "products") content.innerHTML = renderProducts();
    else if (adminUi.tab === "orders") content.innerHTML = renderOrders();
    else if (adminUi.tab === "fagulha") content.innerHTML = renderFagulha();
    else if (adminUi.tab === "community") content.innerHTML = renderCommunityAdmin();
    else if (adminUi.tab === "routes") content.innerHTML = renderRoutes();

    renderAdminNav();
    bindAdminEvents();
  }

  window.renderCultivoAdmin = renderAdmin;
})();
