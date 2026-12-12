/* Rede de segurança: se um ficheiro do site tiver um erro, mostra um aviso vermelho no topo
   a dizer qual é (em vez de a página ficar em branco). Só aparece quando abres o site no teu
   PC (ficheiro local ou localhost) ou se acrescentares ?debug ao endereço. Os visitantes não veem nada.
   Tem de ser o PRIMEIRO script de cada página. */
(function () {
  const FICHEIROS = {
    SITE: "js/config.js", CONFIG: "js/config.js",
    el: "js/comum.js", CATEGORIAS: "js/patrocinios.js", VIDEOS: "galeria/lista.js (corre o atualizar-videos.bat)"
  };
  const erros = [];
  window.addEventListener("error", function (e) {
    if (!e.message) return;
    const onde = e.filename ? " (" + String(e.filename).split("/").slice(-2).join("/") + ", linha " + e.lineno + ")" : "";
    erros.push(e.message + onde);
  });

  document.addEventListener("DOMContentLoaded", function () {
    const local = location.protocol === "file:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || /[?&]debug\b/.test(location.search);
    const requer = (document.body.getAttribute("data-requer") || "SITE,CONFIG,el").split(",");
    const emFalta = [];
    requer.forEach(function (nome) {
      nome = nome.trim();
      let tipo = "undefined";
      try { tipo = new Function("return typeof " + nome)(); } catch (x) {}
      const f = FICHEIROS[nome] || nome;
      if (tipo === "undefined" && emFalta.indexOf(f) === -1) emFalta.push(f);
    });
    if (!local || (!emFalta.length && !erros.length)) return;

    const b = document.createElement("div");
    b.setAttribute("role", "alert");
    b.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:100;padding:12px 44px 12px 16px;background:#7a1530;" +
      "color:#fff;font:600 14px/1.45 system-ui,sans-serif;box-shadow:0 2px 12px rgba(0,0,0,.4)";
    function linha(txt) { const d = document.createElement("div"); d.textContent = txt; b.appendChild(d); }
    if (emFalta.length) {
      linha("Erro no site: não carregou " + emFalta.join(", ") + ".");
      linha("Causa mais comum: uma vírgula a mais ou a menos, ou um ponto e vírgula fora do sítio. Abre a Consola (F12) para ver a linha exata.");
    }
    erros.slice(0, 3).forEach(function (m) { linha("Erro: " + m); });
    const x = document.createElement("button");
    x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", "Fechar aviso");
    x.style.cssText = "position:absolute;top:8px;right:10px;border:0;background:transparent;color:#fff;font-size:22px;cursor:pointer";
    x.addEventListener("click", function () { b.remove(); });
    b.appendChild(x);
    document.body.appendChild(b);
  });
})();
