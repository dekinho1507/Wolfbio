/* Página de seguidores: lê SITE.sociais (js/config.js) e mostra um cartão por rede,
   com o número de seguidores (se o indicares) e um botão que leva ao perfil. */
(function () {
  const raiz = document.getElementById("redes");
  const redes = SITE.sociais || [];
  const nf = new Intl.NumberFormat("pt-PT");
  const reduzir = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const CORES = {
    instagram: "#e1306c", tiktok: "#fe2c55", youtube: "#ff3b3b", twitter: "#1d9bf0", x: "#1d9bf0",
    twitch: "#9146ff", discord: "#5865f2", facebook: "#1877f2", kick: "#53fc18", spotify: "#1db954",
    soundcloud: "#ff5500", threads: "#e8e8e8"
  };
  const TEXTOS = { youtube: { rotulo: "subscritores", botao: "Subscrever" } };

  function textoSobre(hex) {                       // texto claro ou escuro, conforme a cor do botão
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return "";
    const n = parseInt(m[1], 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) {
      v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 0.3 ? "#1d1233" : "#ffffff";
  }
  function temNumero(r) { return typeof r.seguidores === "number" && isFinite(r.seguidores) && r.seguidores >= 0; }

  const animaveis = [];
  function criarContador(valor, rotulo) {
    const bloco = el("div", "contador");
    const num = el("span", "numero", nf.format(valor));
    num.setAttribute("aria-hidden", "true");
    num.dataset.valor = String(valor);
    bloco.appendChild(num);
    bloco.appendChild(el("span", "so-leitor", nf.format(valor) + " " + rotulo));
    const r = el("span", "rotulo", rotulo);
    r.setAttribute("aria-hidden", "true");
    bloco.appendChild(r);
    animaveis.push(num);
    return bloco;
  }

  function criarCartao(r) {
    const chave = String(r.nome || "").toLowerCase();
    const tem = !!r.link;
    const cor = r.cor || CORES[chave] || "";
    const t = TEXTOS[chave] || {};

    const art = el("article", "caixa rede" + (tem ? "" : " sem-link"));
    if (cor) art.style.setProperty("--cor", cor);
    art.appendChild(el("h2", null, r.nome));
    if (r.utilizador) art.appendChild(el("p", "utilizador", r.utilizador));
    if (temNumero(r)) art.appendChild(criarContador(r.seguidores, r.rotulo || t.rotulo || "seguidores"));

    const acoes = el("div", "acoes");
    if (tem) {
      const texto = r.textoBotao || t.botao || "Seguir";
      const a = el("a", "botao-link", texto);
      a.href = urlSegura(r.link);
      a.target = "_blank";
      a.rel = "noopener noreferrer me";
      a.setAttribute("aria-label", texto + " no " + r.nome);
      const cT = textoSobre(cor);
      if (cT) a.style.color = cT;
      acoes.appendChild(a);
    } else {
      acoes.appendChild(el("span", "aviso", "Em Breve"));
    }
    art.appendChild(acoes);
    return art;
  }

  if (!redes.length) {
    raiz.appendChild(el("div", "vazio", "Ainda não há redes sociais. Adiciona-as em SITE.sociais no ficheiro js/config.js."));
    return;
  }

  const comNumero = redes.filter(function (r) { return r.link && temNumero(r); });
  if (comNumero.length > 1) {
    const soma = comNumero.reduce(function (s, r) { return s + r.seguidores; }, 0);
    const total = el("article", "caixa rede total");
    total.appendChild(el("h2", null, "Total"));
    total.appendChild(criarContador(soma, "seguidores no total (soma das redes)"));
    raiz.appendChild(total);
  }
  redes.forEach(function (r) { raiz.appendChild(criarCartao(r)); });

  if (SITE.seguidoresAtualizadoEm) {
    raiz.insertAdjacentElement("afterend", el("p", "atualizado", "Números atualizados a " + SITE.seguidoresAtualizadoEm + "."));
  }

  /* contagem animada quando o número aparece no ecrã */
  function contar(span) {
    const alvo = Number(span.dataset.valor), dur = 1200, ini = performance.now();
    function passo(agora) {
      const p = Math.min(1, (agora - ini) / dur), e = 1 - Math.pow(1 - p, 3);
      span.textContent = nf.format(Math.round(alvo * e));
      if (p < 1) requestAnimationFrame(passo);
    }
    span.textContent = nf.format(0);
    requestAnimationFrame(passo);
  }
  if (!reduzir && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);
        contar(e.target);
      });
    }, { threshold: 0.4 });
    animaveis.forEach(function (n) { obs.observe(n); });
  }
})();
