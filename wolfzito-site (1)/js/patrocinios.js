/* Página de patrocínios. Precisa de js/config.js e js/comum.js carregados antes. */

/* =====================================================================
   2) OS TEUS PATROCÍNIOS
   ---------------------------------------------------------------------
   Estrutura:  CATEGORIA  ->  (SUBCATEGORIAS opcionais)  ->  PATROCÍNIOS

   Uma categoria pode ter patrocínios diretos ("patrocinios") e/ou
   subcategorias ("subcategorias"), cada uma com os seus patrocínios.

   Campos de cada patrocínio:
     nome       título da caixa (texto OU caminho de uma imagem, ex.: "imagens/logo.png")
     alt        nome alternativo da imagem (opcional, só se o nome for imagem)
     descricao  texto curto (opcional, "" para não aparecer)
     textoLink  texto do botão do link (personalizável)
     link       endereço do botão
     codigo     código de desconto (opcional, "" para não aparecer)
     nota       etiqueta curta à frente da caixa, ex.: "Novo" ou "Só até ao fim do mês" (opcional)
     validade   data limite "DD/MM/AAAA" ou "AAAA-MM-DD", ex.: "31/12/2026" (opcional;
                depois dessa data a caixa fica esbatida e diz "Expirou em ...")
     cor        cor de destaque (opcional; se faltar usa a da categoria)
     escala     tamanho da imagem (opcional, número). 1 = normal, 0.8 = 80%, 1.3 = 130%
                Funciona em categorias, subcategorias e patrocínios.

   Atenção às vírgulas entre blocos { }, [ ] e entre campos.
   ===================================================================== */
const CATEGORIAS = [
  {
    nome: "Imagens/assets-wolf.gif",
    alt: "Assets Wolf",
    descricao: "Assets que compartilho com vocês para usarem nos vossos projetos.",
    cor: "#ffb454",
    // escala: 1.1,          // exemplo: podes controlar a escala da categoria também
    subcategorias: [
      {
        nome: "Dezembro 2026",
        alt: "Assets Wolf",
        descricao: "Todos os assets que Wolf mostrou em Dezembro 2026",
        // escala: 0.9,
        patrocinios: [
          {
            nome: "Imagens/katapet.webp",
            descricao: "Pet com inteligência artificial pro VRChat",
            textoLink: "Ver loja",
            link: "https://katapet.com/#inicio",
            codigo: "BEMVINDO",
            nota: "10% de desconto",
            validade: "31/12/2026",
            escala: 1.2
          },
          {
            nome: "Imagens/Logo Marmitinha Store em Neon Cyberpunk.png",
            descricao: "Brevemente",
            textoLink: "",
            link: "",
            codigo: "",
            escala: 2
          }
        ]
      }
    ]
  },
  // ← cola aqui a próxima categoria
];

/* ---------- código da lista (não precisas de mexer daqui para baixo) ---------- */
const raiz = document.getElementById("conteudo");

function ehImagem(v) {
  return /\.(png|jpe?g|gif|webp|svg|avif)(\?.*)?$/i.test(v || "");
}

function nomeDoFicheiro(v) {
  return String(v).split("/").pop().replace(/\.[^.]+$/, "");
}

/* Tamanhos base (em px) conforme o nível do título */
function tamanhoBase(tag) {
  if (tag === "h2") return 90;   // categoria
  if (tag === "h3") return 70;   // subcategoria
  return 55;                     // patrocínio (h4)
}

/* Se o "nome" for um caminho de imagem mostra a imagem; senão mostra o texto.
   escala = 1 (normal). Valores < 1 diminuem, > 1 aumentam. */
function criarTitulo(tag, valor, alt, escala = 1) {
  if (ehImagem(valor)) {
    const t = el(tag);
    const img = document.createElement("img");
    img.className = "logo";
    img.src = encodeURI(valor);
    img.alt = alt || nomeDoFicheiro(valor);
    img.loading = "lazy";

    const esc = Number(escala);
    if (esc && isFinite(esc) && esc > 0 && esc !== 1) {
      const base = tamanhoBase(tag);
      img.style.maxHeight = Math.round(base * esc) + "px";
      img.style.width = "auto";
      img.style.height = "auto";
    }

    img.addEventListener("error", function () {
      const minusculas = valor.toLowerCase();
      if (!img.dataset.tentou && minusculas !== valor) {
        img.dataset.tentou = "1";
        img.src = encodeURI(minusculas);
      }
    });

    t.appendChild(img);
    return t;
  }
  return el(tag, null, valor || "");
}

/* validade em "DD/MM/AAAA" ou "AAAA-MM-DD". Devolve null se estiver vazio/errado. */
function lerValidade(v) {
  const s = String(v || "").trim();
  let a, m, d;
  let r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (r) { a = +r[1]; m = +r[2]; d = +r[3]; }
  else {
    r = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
    if (!r) return null;
    d = +r[1]; m = +r[2]; a = +r[3];
  }
  const fim = new Date(a, m - 1, d, 23, 59, 59);
  const dd = String(d).padStart(2, "0"), mm = String(m).padStart(2, "0");
  return { expirado: new Date() > fim, txt: dd + "/" + mm + "/" + a };
}

/* Detecta "Brevemente" mesmo com letras especiais (ex: 𝗕𝗥𝗘𝗩𝗘𝗠𝗘𝗡𝗧𝗘) */
function ehBrevemente(str) {
  if (!str) return false;
  const limpo = String(str)
    .normalize("NFKC")
    .replace(/[^a-zA-ZÀ-ÿ]/gi, "")
    .toLowerCase();
  return limpo === "brevemente";
}

function criarCaixa(p, corCat) {
  const caixa = el("article", "caixa");
  const cor = p.cor || corCat;
  if (cor) caixa.style.setProperty("--cor", cor);

  caixa.appendChild(criarTitulo("h4", p.nome, p.alt, p.escala));

  const val = lerValidade(p.validade);
  if (p.nota || val) {
    const notas = el("div", "notas");
    if (p.nota) notas.appendChild(el("span", "nota", p.nota));
    if (val) {
      notas.appendChild(el("span", "nota" + (val.expirado ? " expirada" : ""),
        (val.expirado ? "Expirou em " : "Válido até ") + val.txt));
      if (val.expirado) caixa.classList.add("expirada");
    }
    caixa.appendChild(notas);
  }

  // Tratamento especial para "Brevemente"
  if (p.descricao) {
    if (ehBrevemente(p.descricao)) {
      const destaque = el("div", "brevemente");
      destaque.textContent = "BREVEMENTE";
      caixa.appendChild(destaque);
    } else {
      caixa.appendChild(el("p", null, p.descricao));
    }
  }

  const acoes = el("div", "acoes");
  if (p.link) {
    const a = el("a", "botao-link", p.textoLink || "Abrir link");
    a.href = urlSegura(p.link);
    a.target = "_blank";
    a.rel = "noopener noreferrer sponsored";
    acoes.appendChild(a);
  }
  if (p.codigo) {
    const b = el("button", "codigo", "Código: " + p.codigo);
    b.type = "button";
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(p.codigo);
        b.textContent = "Código copiado";
      } catch (e) {
        b.textContent = "Copia manualmente: " + p.codigo;
      }
      setTimeout(() => { b.textContent = "Código: " + p.codigo; }, 2000);
    });
    acoes.appendChild(b);
  }
  if (acoes.children.length) caixa.appendChild(acoes);
  return caixa;
}

function criarGrelha(lista, cor) {
  const g = el("div", "grelha");
  lista.forEach(p => g.appendChild(criarCaixa(p, cor)));
  return g;
}

function desenharLista() {
  raiz.innerHTML = "";
  const cats = CATEGORIAS;
  if (!cats.length) {
    raiz.appendChild(el("div", "vazio", "Ainda não há patrocínios. Adiciona o primeiro na lista CATEGORIAS do código."));
    return;
  }
  cats.forEach(c => {
    const sec = el("section", "categoria");
    sec.appendChild(criarTitulo("h2", c.nome, c.alt, c.escala));
    if (c.descricao) sec.appendChild(el("p", "cat-desc", c.descricao));
    if (c.patrocinios && c.patrocinios.length) {
      sec.appendChild(criarGrelha(c.patrocinios, c.cor));
    }
    (c.subcategorias || []).forEach(s => {
      const sub = el("div", "subcategoria");
      sub.appendChild(criarTitulo("h3", s.nome, s.alt, s.escala));
      if (s.descricao) sub.appendChild(el("p", "sub-desc", s.descricao));
      sub.appendChild(criarGrelha(s.patrocinios || [], s.cor || c.cor));
      sec.appendChild(sub);
    });
    raiz.appendChild(sec);
  });
}

desenharLista();