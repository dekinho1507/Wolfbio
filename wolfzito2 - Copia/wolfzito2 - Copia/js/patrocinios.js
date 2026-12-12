/* Página de patrocínios. Precisa de js/config.js e js/comum.js carregados antes. */

/* =====================================================================
   2) OS TEUS PATROCÍNIOS
   ---------------------------------------------------------------------
   Estrutura:  CATEGORIA  ->  (SUBCATEGORIAS opcionais)  ->  PATROCÍNIOS

   Uma categoria pode ter patrocínios diretos ("patrocinios") e/ou
   subcategorias ("subcategorias"), cada uma com os seus patrocínios.

   Campos de cada patrocínio:
     nome       título da caixa (texto OU caminho de uma imagem, ex.: "Imagens/logo.png")
     alt        nome alternativo da imagem (opcional, só se o nome for imagem)
     descricao  texto curto (opcional, "" para não aparecer)
     textoLink  texto do botão do link (personalizável)
     link       endereço do botão
     codigo     código de desconto (opcional). Ao clicar, copia e o botão mostra "Copiado!"
     nota       etiqueta curta, ex.: "Novo". Se tiver "10% de desconto" (ou "10% off") e a caixa
                tiver preço, o preço com desconto é calculado sozinho
     validade   data limite "DD/MM/AAAA" ou "AAAA-MM-DD", ex.: "31/12/2026" (opcional; depois
                dessa data a caixa fica esbatida e diz "Expirou em ...").
                Também aceita "Não definida" ou outro texto, ex.: "Até esgotar"
     cor        cor de destaque (opcional; se faltar usa a da categoria)
     escala     tamanho da imagem do nome (opcional, número). 1 = normal, 0.8 = 80%, 1.3 = 130%
                Funciona em categorias, subcategorias e patrocínios.

     foto       foto do produto, no fim da caixa (opcional), ex.: "Imagens/produto.png"
     fotoAlt    texto alternativo da foto (opcional)
     escalaFoto tamanho da foto (opcional). 1 = normal, 0.8 = 80%, 1.3 = 130%
     preco      preço em letras grandes, antes da foto (opcional), ex.: 12.5 ou "12,50".
                Também aceita texto, ex.: "Grátis" ou "Desde 5€"
     moeda      moeda do preço (opcional; por defeito a de SITE.moeda em js/config.js):
                "EUR" (euro), "USD" (dólar), "JPY" (iene) ou "BRL" (real).
                Também aceita "€", "$", "¥", "R$" ou os nomes "euro", "dolar", "iene", "real"
     destaque   true = a caixa ganha um brilho à volta (opcional)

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
            // preco: 9.99,                    // preço (opcional)
            // foto: "Imagens/produto.png",    // foto do produto (opcional)
            // destaque: true,                 // brilho à volta da caixa (opcional)
            descricao: "Pet com inteligência artificial pro VRChat",
            textoLink: "Katapet",
            link: "https://katapet.com/#inicio",
            codigo: "BEMVINDO",
            nota: "10% de desconto",
            validade: "31/12/2026",
            preco: 47.00,
            moeda: "BRL",
            foto: "Imagens/1039230865313282048.avif",
            destaque: true,
            escala: 1.2
          },
          {
            nome: "Imagens/Logo Marmitinha Store em Neon Cyberpunk.png",
            foto: "",
            descricao: "Brevemente",
            textoLink: "",
            link: "",
            codigo: "",
            nota: "",
            validade: "",
            destaque: false,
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

/* caminho de imagem seguro para o browser (espaços e acentos); não codifica duas vezes */
function caminho(v) {
  v = String(v);
  return /%[0-9a-f]{2}/i.test(v) ? v : encodeURI(v);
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
    img.src = caminho(valor);
    img.alt = alt || nomeDoFicheiro(valor);
    img.loading = "lazy";

    const esc = Number(escala);
    if (esc && isFinite(esc) && esc > 0 && esc !== 1) {
      const base = tamanhoBase(tag);
      img.style.maxHeight = Math.round(base * esc) + "px";
      img.style.width = "auto";
      img.style.height = "auto";
    }

    img.addEventListener("error", function () {          // se falhar, tenta o caminho em minúsculas (1 vez)
      const minusculas = valor.toLowerCase();
      if (!img.dataset.tentou && minusculas !== valor) {
        img.dataset.tentou = "1";
        img.src = caminho(minusculas);
      }
    });

    t.appendChild(img);
    return t;
  }
  return el(tag, null, valor || "");
}

/* validade: data "DD/MM/AAAA" ou "AAAA-MM-DD"; "Não definida" (ou 0, "sem validade"...); ou texto livre.
   Devolve null se estiver vazio. */
function lerValidade(v) {
  const s = String(v == null ? "" : v).trim();
  if (!s) return null;
  const norm = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/^(0|nao definida|nao definido|indefinida|indefinido|sem validade|n\/d|nd)$/.test(norm)) {
    return { semData: true, txt: "Não definida" };
  }
  let a, m, d;
  let r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (r) { a = +r[1]; m = +r[2]; d = +r[3]; }
  else {
    r = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
    if (r) { d = +r[1]; m = +r[2]; a = +r[3]; }
  }
  if (a) {
    const fim = new Date(a, m - 1, d, 23, 59, 59);
    if (fim.getMonth() === m - 1 && fim.getDate() === d) {     // data real (não aceita 31/13/2026)
      const dd = String(d).padStart(2, "0"), mm = String(m).padStart(2, "0");
      return { expirado: new Date() > fim, txt: dd + "/" + mm + "/" + a };
    }
  }
  return { semData: true, txt: s };                            // texto livre (ou data inválida, fica visível)
}

/* ---------- preço e desconto ---------- */
function lerNumero(v) {
  if (typeof v === "number") return isFinite(v) ? v : NaN;
  let s = String(v == null ? "" : v).replace(/\s/g, "")
    .replace(/^(r\$|us\$|\$|€|¥|￥|eur|usd|jpy|brl)/i, "").replace(/(r\$|us\$|\$|€|¥|￥|eur|usd|jpy|brl)$/i, "");
  if (!/^[\d.,]+$/.test(s)) return NaN;                        // texto como "Grátis" ou "Desde 5€"
  const vir = s.lastIndexOf(","), pon = s.lastIndexOf(".");
  if (vir !== -1 && pon !== -1) {
    s = vir > pon ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  } else if (vir !== -1) {
    s = s.replace(",", ".");
  }
  const n = parseFloat(s);
  return isFinite(n) ? n : NaN;
}

/* Moedas disponíveis. Cada uma é escrita como no seu país: 12,00 € · $12.00 · ¥1,200 · R$ 12,00 */
const MOEDAS = {
  EUR: { locale: "pt-PT", decimais: 2 },
  USD: { locale: "en-US", decimais: 2 },
  JPY: { locale: "en-US", decimais: 0 },     // o iene não tem cêntimos
  BRL: { locale: "pt-BR", decimais: 2 }
};
const NOMES_MOEDA = {
  "€": "EUR", eur: "EUR", euro: "EUR", euros: "EUR",
  "$": "USD", "us$": "USD", usd: "USD", dolar: "USD", dolares: "USD", dollar: "USD", dollars: "USD",
  "¥": "JPY", "￥": "JPY", jpy: "JPY", iene: "JPY", ienes: "JPY", yen: "JPY",
  "r$": "BRL", brl: "BRL", real: "BRL", reais: "BRL"
};
/* devolve "EUR", "USD", "JPY" ou "BRL" (ou null se não reconhecer) */
function lerMoeda(v) {
  const s = String(v == null ? "" : v).trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return NOMES_MOEDA[s] || null;
}
function casasDecimais(moeda) {
  const cod = lerMoeda(moeda);
  return cod ? MOEDAS[cod].decimais : 2;
}
function formatarPreco(n, moeda) {
  if (n === 0) return "Grátis";
  const cod = lerMoeda(moeda);
  if (cod) {
    const m = MOEDAS[cod];
    return new Intl.NumberFormat(m.locale, {
      style: "currency", currency: cod, minimumFractionDigits: m.decimais, maximumFractionDigits: m.decimais
    }).format(n);
  }
  const t = new Intl.NumberFormat("pt-PT", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  return String(moeda) + " " + t;                // símbolo desconhecido: aparece como escreveste
}

/* percentagem de desconto escrita na nota, ex.: "10% de desconto" ou "15% off". 0 se não houver. */
function lerDesconto(nota) {
  const s = String(nota || "");
  if (!/desconto|\boff\b/i.test(s)) return 0;
  const m = /(\d+(?:[.,]\d+)?)\s*%/.exec(s);
  if (!m) return 0;
  const v = parseFloat(m[1].replace(",", "."));
  return v > 0 && v < 100 ? v : 0;
}

function leitor(txt) { return el("span", "so-leitor", txt); }

function criarPreco(p, val) {
  const moeda = p.moeda || (typeof SITE !== "undefined" && SITE.moeda) || "€";
  const bloco = el("div", "preco");
  const n = lerNumero(p.preco);
  if (isNaN(n)) {                                              // texto livre
    bloco.appendChild(el("span", "preco-atual", String(p.preco)));
    return bloco;
  }
  const desc = (val && val.expirado) ? 0 : lerDesconto(p.nota);   // oferta expirada: preço normal
  if (desc > 0 && n > 0) {
    const f = Math.pow(10, casasDecimais(moeda));
    const final = Math.round(n * (100 - desc) / 100 * f) / f;
    const topo = el("div", "preco-topo");
    topo.appendChild(leitor("Preço original "));
    topo.appendChild(el("s", "preco-antigo", formatarPreco(n, moeda)));
    topo.appendChild(el("span", "preco-desc", "-" + String(desc).replace(".", ",") + "%"));
    bloco.appendChild(topo);
    bloco.appendChild(leitor("Preço com desconto "));
    bloco.appendChild(el("span", "preco-atual", formatarPreco(final, moeda)));
  } else {
    bloco.appendChild(el("span", "preco-atual", formatarPreco(n, moeda)));
  }
  return bloco;
}

function criarFoto(p) {
  if (!p.foto) return null;
  const img = document.createElement("img");
  img.className = "foto-produto";
  img.src = caminho(p.foto);
  img.alt = p.fotoAlt || (ehImagem(p.nome) ? (p.alt || nomeDoFicheiro(p.nome)) : String(p.nome || "Foto do produto"));
  img.loading = "lazy";
  const esc = Number(p.escalaFoto);
  if (esc && isFinite(esc) && esc > 0 && esc !== 1) {
    const t = Math.round(132 * esc) + "px";
    img.style.width = t;
    img.style.height = t;
  }
  img.addEventListener("error", function () {
    const minusculas = String(p.foto).toLowerCase();
    if (!img.dataset.tentou && minusculas !== p.foto) {
      img.dataset.tentou = "1";
      img.src = caminho(minusculas);
    }
  });
  return img;
}

/* ---------- copiar o código (com animação "Copiado!") ---------- */
function copiarAntigo(txt) {
  try {
    const ta = document.createElement("textarea");
    ta.value = txt;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0;left:-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return !!ok;
  } catch (e) { return false; }
}
function copiarTexto(txt) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(txt).then(function () { return true; }, function () { return copiarAntigo(txt); });
  }
  return Promise.resolve(copiarAntigo(txt));
}
function criarBotaoCodigo(codigo) {
  const b = el("button", "codigo", "Código: " + codigo);
  b.type = "button";
  b.setAttribute("aria-live", "polite");
  function repor() {
    b.classList.remove("copiado");
    b.textContent = "Código: " + codigo;
    b.style.minWidth = "";
  }
  b.addEventListener("click", function () {
    copiarTexto(codigo).then(function (ok) {
      clearTimeout(b._t);
      if (!b.style.minWidth) b.style.minWidth = b.offsetWidth + "px";   // o botão não muda de largura
      if (ok) {
        b.classList.remove("copiado");
        void b.offsetWidth;                                             // reinicia a animação
        b.classList.add("copiado");
        b.textContent = "";
        const ic = el("span", "check");
        ic.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        b.appendChild(ic);
        b.appendChild(document.createTextNode("Copiado!"));
      } else {
        b.classList.remove("copiado");
        b.textContent = "Copia manualmente: " + codigo;
      }
      b._t = setTimeout(repor, 2000);
    });
  });
  return b;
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
  if (p.destaque === true || String(p.destaque).toLowerCase() === "true") caixa.classList.add("destaque");

  const corpo = el("div", "caixa-corpo");
  corpo.appendChild(criarTitulo("h4", p.nome, p.alt, p.escala));

  const val = lerValidade(p.validade);
  if (p.nota || val) {
    const notas = el("div", "notas");
    if (p.nota) notas.appendChild(el("span", "nota", p.nota));
    if (val) {
      if (val.semData) {
        notas.appendChild(el("span", "nota", "Validade: " + val.txt));
      } else {
        notas.appendChild(el("span", "nota" + (val.expirado ? " expirada" : ""),
          (val.expirado ? "Expirou em " : "Válido até ") + val.txt));
        if (val.expirado) caixa.classList.add("expirada");
      }
    }
    corpo.appendChild(notas);
  }

  // Tratamento especial para "Brevemente"
  if (p.descricao) {
    if (ehBrevemente(p.descricao)) {
      const destaque = el("div", "brevemente");
      destaque.textContent = "BREVEMENTE";
      corpo.appendChild(destaque);
    } else {
      corpo.appendChild(el("p", null, p.descricao));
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
  if (p.codigo) acoes.appendChild(criarBotaoCodigo(p.codigo));
  if (acoes.children.length) corpo.appendChild(acoes);
  caixa.appendChild(corpo);

  /* lado direito da caixa: preço (grande) e foto do produto, ambos opcionais */
  const temPreco = p.preco !== undefined && p.preco !== null && String(p.preco).trim() !== "";
  const foto = criarFoto(p);
  if (temPreco || foto) {
    caixa.classList.add("com-lateral");
    const lateral = el("div", "caixa-lateral");
    if (temPreco) lateral.appendChild(criarPreco(p, val));
    if (foto) lateral.appendChild(foto);
    caixa.appendChild(lateral);
  }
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
