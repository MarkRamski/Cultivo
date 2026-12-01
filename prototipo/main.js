// Inicializador do Hub Cultivo (sincroniza App Android + Painel Web)
(function () {
  const Store = window.CultivoStore;
  const workspace = document.getElementById("workspace");

  function renderAll() {
    window.renderCultivoMobile();
    window.renderCultivoAdmin();
  }

  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll("[data-view]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      workspace.className = `workspace view-${btn.dataset.view}`;
    };
  });

  document.getElementById("btn-reset-demo").onclick = () => {
    Store.reset();
  };

  Store.subscribe(renderAll);
  renderAll();
})();
