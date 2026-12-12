# Guia do site Wolfzito's Bio

## Estrutura de ficheiros
```
index.html            página de patrocínios (página inicial)
seguidores.html       página de redes sociais e seguidores
css/estilo.css        aspeto de todo o site
js/config.js          ← nomes, Discord, moeda, menu, redes sociais, ajustes do fundo
js/patrocinios.js     ← os teus patrocínios (lista CATEGORIAS)
js/comum.js           menu, botão Discord e rodapé (partilhado)
js/seguidores.js      cartões e contadores de seguidores
js/fundo.js           sakura, vento e pétalas
js/diagnostico.js     aviso vermelho se um ficheiro tiver erro (só aparece no teu PC)
Imagens/              logótipos e fotos de produtos
```
Para ver o site no PC, abre o `index.html` no browser. Depois de gravares uma alteração, usa `Ctrl+Shift+R`.

## Patrocínios
Edita a lista `CATEGORIAS` em `js/patrocinios.js`. Estrutura: categoria → (subcategorias opcionais) → patrocínios.

```js
{
  nome: "Imagens/logo.png",   // texto ou caminho de imagem (png, jpg, gif, webp, svg, avif)
  alt: "Nome da marca",       // opcional: texto alternativo se o nome for imagem
  escala: 1.2,                // opcional: tamanho da imagem do nome (1 = normal)
  descricao: "Texto curto",
  textoLink: "Ver loja",      // texto do botão
  link: "https://...",
  codigo: "WOLF10",           // opcional; ao clicar copia e o botão mostra "Copiado!"
  nota: "10% de desconto",    // opcional: etiqueta
  validade: "31/12/2026",     // opcional: data, "Não definida" ou texto livre
  cor: "#ffb454",             // opcional

  foto: "Imagens/produto.png",// opcional: foto do produto, no fim da caixa
  fotoAlt: "Nome do produto", // opcional
  escalaFoto: 1,              // opcional: tamanho da foto (0.8 = 80%, 1.3 = 130%)
  preco: 12.5,                // opcional: preço em letras grandes, antes da foto
  moeda: "€",                 // opcional: "€", "$", "R$" (por defeito usa SITE.moeda)
  destaque: true              // opcional: brilho à volta da caixa
}
```
Regras: vírgula entre blocos e entre campos (nunca depois do último). Todos os campos novos são opcionais; sem eles a caixa fica como antes.

### Foto e preço
- A **foto** aparece no fim (lado direito) da caixa e o **preço** aparece em letras grandes antes dela. Podes usar só um, os dois ou nenhum. No telemóvel ficam por baixo do texto.
- `preco` aceita número (`12.5`) ou texto (`"12,50"`, `"Grátis"`, `"Desde 5€"`). `0` mostra "Grátis".
- O símbolo da moeda vem de `SITE.moeda` em `js/config.js`; muda num produto com `moeda: "$"`.

### Desconto automático
Se a `nota` tiver uma percentagem e a palavra "desconto" (ou "off"), por exemplo `"10% de desconto"`, e a caixa tiver `preco`, aparece o preço original pequeno e riscado, uma etiqueta "-10%" e, em grande, o preço já com desconto.
- Se a `validade` já passou, o desconto deixa de ser aplicado e mostra o preço normal.
- Uma nota como `"100% original"` não conta, porque não tem "desconto".

### Validade
- Data: `"31/12/2026"` ou `"2026-12-31"`. Mostra "Válido até ...". Depois da data a caixa fica esbatida e diz "Expirou em ...".
- `"Não definida"` (ou `"0"`, `"sem validade"`) mostra "Validade: Não definida" e a oferta nunca expira.
- Qualquer outro texto aparece como escreveste, ex.: `"Até esgotar"`. Uma data impossível (ex.: `"31/13/2026"`) também aparece como texto, para veres o erro.

### Destaque
`destaque: true` dá um brilho rosa e lilás à volta da caixa, a combinar com o fundo. Com "reduzir animações" ativo no sistema, o brilho fica parado.

### Copiar o código
Ao clicar em "Código: XXXX", o código é copiado e o botão mostra "Copiado!" com um visto animado durante 2 segundos.

## Seguidores e redes sociais
A lista `sociais` em `js/config.js` serve o rodapé de todas as páginas e a página **Redes Sociais**. Adicionas uma rede uma vez e aparece nos dois sítios.

```js
sociais: [
  { nome: "Instagram", link: "https://www.instagram.com/o-teu-utilizador/", utilizador: "@o-teu-utilizador", seguidores: 12500 },
  { nome: "YouTube",   link: "https://www.youtube.com/@o-teu-canal",        seguidores: 1530 },
  { nome: "Twitch",    link: "" }     // sem link: riscado e "Em Breve"
]
```

| Campo | O que faz |
|---|---|
| `nome` | nome da rede |
| `link` | endereço do teu perfil; o botão "Seguir" leva direto para lá. Vazio = "Em Breve" |
| `seguidores` | número (opcional). Sem ele, o cartão mostra só o botão |
| `utilizador` | ex.: `"@wolfzito_"` (opcional) |
| `rotulo` | texto por baixo do número, ex.: `"subscritores"` (YouTube já usa este por defeito) |
| `textoBotao` | texto do botão (por defeito "Seguir"; YouTube "Subscrever") |
| `cor` | cor de destaque em hexadecimal (as redes conhecidas já têm cor própria) |

- Com duas ou mais redes com número, aparece um cartão **Total** (soma das redes).
- `seguidoresAtualizadoEm: "11/12/2026"` mostra "Números atualizados a ..." no fundo da página.
- **Os números são escritos por ti.** Para atualizar, muda o valor de `seguidores`, grava e volta a publicar.

Menu, Discord e rodapé também estão no `js/config.js`. Para uma página nova, junta uma linha em `paginas`.

## Ajustes do fundo (`CONFIG` em js/config.js)
| Campo | O que faz |
|---|---|
| `petalas` | `0.5` metade das pétalas, `2` o dobro |
| `vento` | `0` sem vento, `2` vento forte |
| `raioRato` | tamanho da zona do rato que empurra as pétalas |
| `arvore` | `false` esconde os ramos |

## Se o site ficar sem menu, rodapé ou fundo
Quase sempre há uma vírgula a mais ou a menos, ou um `;` fora do sítio, num ficheiro `.js`. Abre a página no teu PC: um aviso vermelho no topo diz qual é o ficheiro. Carrega em `F12` e abre a Consola para ver a linha exata. O aviso só aparece no teu PC; os visitantes não o veem.

## Imagens
- Usa nomes sem espaços nem acentos, de preferência em minúsculas (`marmitinha-logo.png`). Online, maiúsculas e minúsculas contam.
- Imagens grandes atrasam o site. Logótipos de 1 a 2 MB podem ser reduzidos para algumas dezenas de KB (por exemplo, 400 px de largura em WebP).

## Prompt para pedires a uma IA (cola o ficheiro indicado a seguir ao texto)
```
Vou colar o conteúdo do ficheiro js/patrocinios.js do meu site.
Quero que adiciones o seguinte, sem mexer em mais nada e sem remover o que já existe:

- Categoria: [nome] (já existe / é nova)
- Subcategoria: [nome ou "nenhuma"] (já existe / é nova)
- Nome do patrocínio (texto ou caminho da imagem): [...]
- Descrição: [...]
- Texto do botão: [...]
- Link: [...]
- Código de desconto: [... ou nenhum]
- Nota: [... ou nenhuma]
- Validade: [DD/MM/AAAA, "Não definida" ou nenhuma]
- Preço: [... ou nenhum]
- Foto do produto: [caminho ou nenhuma]
- Destaque (brilho): [sim ou não]
- Cor: [hex ou "usar a da categoria"]

Devolve-me o ficheiro completo atualizado, em português de Portugal,
e diz-me o que alteraste numa frase.
```

## Publicar (Cloudflare Pages)
Envia a pasta do site inteira (com `index.html` na raiz, mais `css`, `js` e `Imagens`). Para atualizar, envia de novo a pasta. Ficheiros com mais de 25 MiB são recusados.
