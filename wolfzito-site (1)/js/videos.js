/* Página de vídeos: mosaico estilo Instagram + reprodutor.
   A lista vem de galeria/lista.js (gerada por atualizar-videos). */
(function () {
  const raiz = document.getElementById("galeria");
  const lista = Array.isArray(window.VIDEOS) ? window.VIDEOS : [];
  const base = (SITE.galeriaBase || "galeria/").replace(/\/?$/, "/");

  function url(nome) { return base + String(nome).split("/").map(encodeURIComponent).join("/"); }
  function formatar(seg) {
    if (!isFinite(seg)) return "";
    const m = Math.floor(seg / 60), s = Math.floor(seg % 60);
    return m + ":" + String(s).padStart(2, "0");
  }
  function tocar(v) { const p = v.play(); if (p && p.catch) p.catch(function () {}); }

  if (!lista.length) {
    raiz.appendChild(el("div", "vazio",
      "Ainda não há vídeos. Larga os ficheiros na pasta \"galeria\" e corre o atualizar-videos."));
    return;
  }

  /* ---------- mosaico ---------- */
  const podeHover = !!(window.matchMedia && window.matchMedia("(hover: hover)").matches);

  function carregar(v) {
    if (v.dataset.pronto) return;
    v.dataset.pronto = "1";
    v.preload = "metadata";
    v.src = v.dataset.src + (v.poster ? "" : "#t=0.1");   // #t=0.1 mostra a primeira imagem do vídeo
  }

  const obs = "IntersectionObserver" in window
    ? new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (!e.isIntersecting) return;
          obs.unobserve(e.target);
          const v = e.target.querySelector("video");
          if (v && !v.poster) carregar(v);
        });
      }, { rootMargin: "300px" })
    : null;

  const mosaico = el("div", "mosaico");
  lista.forEach(function (item, i) {
    const b = el("button", "tile");
    b.type = "button";
    b.setAttribute("aria-label", "Abrir vídeo: " + item.titulo);

    const vid = document.createElement("video");
    vid.muted = true; vid.loop = true; vid.playsInline = true; vid.preload = "none";
    vid.setAttribute("muted", ""); vid.setAttribute("playsinline", "");
    if (item.poster) vid.poster = url(item.poster);
    vid.dataset.src = url(item.ficheiro);
    b.appendChild(vid);

    const play = el("span", "icone-play");
    play.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>';
    b.appendChild(play);
    const dur = el("span", "duracao");
    b.appendChild(dur);
    b.appendChild(el("span", "titulo-tile", item.titulo));

    vid.addEventListener("loadedmetadata", function () { dur.textContent = formatar(vid.duration); });
    if (podeHover) {
      b.addEventListener("mouseenter", function () { carregar(vid); tocar(vid); });
      b.addEventListener("mouseleave", function () { vid.pause(); try { vid.currentTime = 0; } catch (e) {} });
    }
    b.addEventListener("click", function () { abrir(i); });
    mosaico.appendChild(b);

    if (obs) obs.observe(b); else if (!item.poster) carregar(vid);
  });
  raiz.appendChild(mosaico);

  /* ---------- reprodutor (janela por cima) ---------- */
  let atual = -1, ultimoFoco = null;
  const visor = el("div", "visor");
  visor.setAttribute("role", "dialog");
  visor.setAttribute("aria-modal", "true");
  visor.setAttribute("aria-label", "Reprodutor de vídeo");
  const caixa = el("div", "visor-caixa");
  const player = document.createElement("video");
  player.controls = true; player.playsInline = true; player.setAttribute("playsinline", "");
  const titulo = el("div", "visor-titulo");
  caixa.appendChild(player); caixa.appendChild(titulo);

  function botao(cls, rotulo, texto) {
    const b = el("button", "visor-btn " + cls, texto);
    b.type = "button";
    b.setAttribute("aria-label", rotulo);
    return b;
  }
  const fechar = botao("fechar", "Fechar", "×");
  const ant = botao("ant", "Vídeo anterior", "‹");
  const seg = botao("seg", "Vídeo seguinte", "›");
  [caixa, fechar, ant, seg].forEach(function (n) { visor.appendChild(n); });
  document.body.appendChild(visor);

  function abrir(i) {
    if (atual === -1) ultimoFoco = document.activeElement;
    atual = (i + lista.length) % lista.length;
    const item = lista[atual];
    titulo.textContent = item.titulo;
    player.poster = item.poster ? url(item.poster) : "";
    player.src = url(item.ficheiro);
    ant.hidden = seg.hidden = lista.length < 2;
    visor.classList.add("aberto");
    document.body.style.overflow = "hidden";
    fechar.focus();
    tocar(player);
  }
  function fecharVisor() {
    if (atual === -1) return;
    player.pause();
    player.removeAttribute("src");
    player.load();
    visor.classList.remove("aberto");
    document.body.style.overflow = "";
    atual = -1;
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  }

  player.addEventListener("error", function () {
    if (atual === -1) return;
    titulo.textContent = "Não foi possível reproduzir este vídeo neste browser. Converte-o para MP4 (H.264).";
  });
  fechar.addEventListener("click", fecharVisor);
  ant.addEventListener("click", function () { abrir(atual - 1); });
  seg.addEventListener("click", function () { abrir(atual + 1); });
  visor.addEventListener("click", function (e) { if (e.target === visor) fecharVisor(); });

  document.addEventListener("keydown", function (e) {
    if (atual === -1) return;
    if (e.key === "Escape") { fecharVisor(); return; }
    if (e.key === "ArrowLeft" && document.activeElement !== player) abrir(atual - 1);
    if (e.key === "ArrowRight" && document.activeElement !== player) abrir(atual + 1);
    if (e.key === "Tab") {
      const foc = [fechar, ant, seg, player].filter(function (x) { return !x.hidden; });
      const k = foc.indexOf(document.activeElement);
      if (e.shiftKey && k <= 0) { e.preventDefault(); foc[foc.length - 1].focus(); }
      else if (!e.shiftKey && k === foc.length - 1) { e.preventDefault(); foc[0].focus(); }
    }
  });
})();
