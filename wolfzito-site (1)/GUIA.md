# Guia do site Wolfzito's Bio

## Estrutura de ficheiros
```
index.html            página de patrocínios (página inicial)
videos.html           página de vídeos (mosaico)
seguidores.html       página de seguidores (um cartão por rede social)
css/estilo.css        aspeto de todo o site
js/config.js          ← nomes, Discord, menu, redes sociais e seguidores, ajustes do fundo
js/patrocinios.js     ← os teus patrocínios (lista CATEGORIAS)
js/comum.js           menu, botão Discord e rodapé (partilhado)
js/videos.js          mosaico e reprodutor de vídeos
js/seguidores.js      cartões e contadores de seguidores
js/fundo.js           sakura, vento e pétalas
galeria/              ← largas aqui os vídeos
galeria/lista.js      lista de vídeos (gerada automaticamente)
atualizar-videos.js   script que gera a lista
atualizar-videos.bat  duplo clique no Windows para correr o script
Imagens/              logótipos (assets-wolf.gif, katapet.webp, ...)
```
Copia a tua pasta `Imagens` (com o `katapet.webp`) para dentro desta pasta do site.

Para ver o site no PC, abre o `index.html` no browser. Depois de gravares uma alteração, usa `Ctrl+Shift+R`.

## Vídeos: como adicionar
1. Larga os ficheiros de vídeo na pasta `galeria`.
2. Faz duplo clique em `atualizar-videos.bat` (precisa do Node.js, https://nodejs.org). Noutros sistemas: `node atualizar-videos.js`.
3. Abre `videos.html`. Os vídeos aparecem em mosaico, os mais recentes primeiro.
4. Para publicar, envia a pasta toda de novo (inclui `galeria/lista.js`).

Detalhes:
- **Título:** vem do nome do ficheiro (`ferias-na-praia.mp4` → "ferias na praia"). Renomeia o ficheiro para mudares o título.
- **Capa (opcional):** põe uma imagem com o mesmo nome do vídeo (`ferias-na-praia.jpg`). Sem capa, usa-se a primeira imagem do vídeo.
- **Formatos:** .mp4, .m4v, .mov, .webm, .ogv, .ogg, .mkv. O mais seguro é MP4 com H.264. Vídeos .mov de iPhone (HEVC) e .mkv podem não tocar no Chrome ou Firefox; converte-os para MP4 (por exemplo com o HandBrake).
- **Pré-visualização:** no computador, passar o rato sobre um quadrado reproduz o vídeo sem som. Clicar abre o reprodutor (setas para mudar, Esc para fechar).

### Limite de tamanho (importante)
O Cloudflare Pages só aceita ficheiros até 25 MiB cada. O script avisa se um vídeo passar disso. Opções: comprimir o vídeo (clips curtos em 720p costumam ficar bem abaixo), ou alojar os vídeos noutro sítio e indicar o endereço em `galeriaBase` no `js/config.js`. O próprio Cloudflare sugere o R2 para ficheiros grandes; vê os preços e limites grátis do R2 antes de decidires.

## Patrocínios
Edita a lista `CATEGORIAS` em `js/patrocinios.js`. Estrutura: categoria → (subcategorias opcionais) → patrocínios.

```js
{
  nome: "Imagens/logo.png",   // texto ou caminho de imagem (png, jpg, gif, webp, svg, avif)
  alt: "Nome da marca",       // opcional: texto alternativo se o nome for imagem
  descricao: "Texto curto",
  textoLink: "Ver loja",      // texto do botão
  link: "https://...",
  codigo: "WOLF10",           // "" se não houver
  nota: "10% de desconto",    // opcional: etiqueta
  validade: "31/12/2026",     // opcional: DD/MM/AAAA ou AAAA-MM-DD; depois disso fica esbatido
  cor: "#ffb454"              // opcional
}
```
Regras: vírgula entre blocos e entre campos (nunca depois do último). Se o site ficar em branco, abre F12 → Consola; quase sempre falta uma vírgula.

## Seguidores e redes sociais
A lista `sociais` em `js/config.js` serve o rodapé de todas as páginas e a página **Seguidores**. Adicionas uma rede uma vez e aparece nos dois sítios.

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

Com "reduzir animações" ativo no sistema, o fundo fica parado.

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
- Validade: [DD/MM/AAAA ou nenhuma]
- Cor: [hex ou "usar a da categoria"]

Devolve-me o ficheiro completo atualizado, em português de Portugal,
e diz-me o que alteraste numa frase.
```

## Publicar (Cloudflare Pages)
Envia a pasta do site inteira (com `index.html` na raiz, mais `css`, `js`, `galeria`, `Imagens`). Para atualizar, envia de novo a pasta. Ficheiros com mais de 25 MiB são recusados.
