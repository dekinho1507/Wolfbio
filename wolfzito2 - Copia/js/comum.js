/* Partes comuns a todas as páginas: funções auxiliares, menu, Discord e rodapé.
   Precisa de js/config.js carregado antes. */

function el(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt) e.textContent = txt;
  return e;
}
function urlSegura(l) {
  if (!l) return "";
  return /^https?:\/\//i.test(l) ? l : "https://" + l.replace(/^\/+/, "");
}

(function montarPagina() {
  /* ---------- menu de páginas ---------- */
  const menu = document.getElementById("menu");
  if (menu) {
    const normal = function (l) {
      return String(l || "").split("#")[0].split("?")[0].split("/").pop().replace(/\.html$/i, "") || "index";
    };
    const atual = normal(location.pathname);
    (SITE.paginas || []).forEach(function (p) {
      const a = el("a", null, p.nome);
      a.href = p.link;
      if (normal(p.link) === atual) a.setAttribute("aria-current", "page");
      menu.appendChild(a);
    });
  }

  /* ---------- Discord ---------- */
  function criarBotaoDiscord() {
    const a = el("a", "btn-discord");
    a.href = urlSegura(SITE.discordLink);
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    const ic = document.createElement("span");
    ic.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>';
    ic.style.display = "inline-flex";
    a.appendChild(ic);
    a.appendChild(document.createTextNode(SITE.discordNome + " no Discord"));
    return a;
  }
  const topo = document.getElementById("discord-topo");
  if (topo) topo.appendChild(criarBotaoDiscord());

  /* ---------- rodapé ---------- */
  const rodape = document.getElementById("rodape");
  if (rodape) {
    const caixaDiscord = el("div");
    caixaDiscord.appendChild(criarBotaoDiscord());
    rodape.appendChild(caixaDiscord);

    const caixaSociais = el("div", "sociais");
    caixaSociais.setAttribute("aria-label", "Redes sociais");
    (SITE.sociais || []).forEach(function (r) {
      if (r.link) {
        const a = el("a", "social", r.nome);
        a.href = urlSegura(r.link);
        a.target = "_blank";
        a.rel = "noopener noreferrer me";
        caixaSociais.appendChild(a);
      } else {
        const s = el("span", "social sem-link", r.nome);   // sem link: riscado + "Em Breve"
        s.title = "Brevemente disponível";
        s.setAttribute("aria-label", r.nome + " (Em Breve)");
        caixaSociais.appendChild(s);
      }
    });
    rodape.appendChild(caixaSociais);

    if (document.body.hasAttribute("data-afiliados")) {
      rodape.appendChild(el("p", null, "Alguns links podem dar-me uma pequena comissão, sem custo extra para ti."));
    }
    rodape.appendChild(el("p", "direitos",
      "© " + new Date().getFullYear() + " " + SITE.autor + ". Todos os direitos reservados. " +
      "O design, os textos e os assets originais deste site pertencem a " + SITE.autor + ", salvo indicação em contrário. " +
      "Nomes, marcas e logótipos de parceiros pertencem aos respetivos proprietários."));
  }
})();
