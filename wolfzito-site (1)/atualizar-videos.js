/* Lê a pasta "galeria" e escreve galeria/lista.js com todos os vídeos encontrados.
   Corre com:  node atualizar-videos.js   (ou faz duplo clique em atualizar-videos.bat no Windows) */
const fs = require("fs");
const path = require("path");

const PASTA = path.join(__dirname, "galeria");
const SAIDA = path.join(PASTA, "lista.js");
const VIDEOS = [".mp4", ".m4v", ".mov", ".webm", ".ogv", ".ogg", ".mkv"];
const IMAGENS = [".jpg", ".jpeg", ".png", ".webp"];
const LIMITE_MB = 25;   // limite por ficheiro do Cloudflare Pages

if (!fs.existsSync(PASTA)) fs.mkdirSync(PASTA, { recursive: true });

const ficheiros = fs.readdirSync(PASTA, { withFileTypes: true })
  .filter(function (d) { return d.isFile(); })
  .map(function (d) { return d.name; });

/* capa opcional: uma imagem com o mesmo nome do vídeo (ex.: ferias.mp4 + ferias.jpg) */
const capas = {};
ficheiros.forEach(function (f) {
  const ext = path.extname(f).toLowerCase();
  if (IMAGENS.indexOf(ext) !== -1) capas[path.basename(f, path.extname(f)).toLowerCase()] = f;
});

const lista = ficheiros
  .filter(function (f) { return VIDEOS.indexOf(path.extname(f).toLowerCase()) !== -1; })
  .map(function (f) {
    const st = fs.statSync(path.join(PASTA, f));
    const nome = path.basename(f, path.extname(f));
    return {
      ficheiro: f,
      titulo: nome.replace(/[-_]+/g, " ").trim(),
      poster: capas[nome.toLowerCase()] || "",
      data: st.mtimeMs,
      mb: st.size / 1048576
    };
  })
  .sort(function (a, b) { return b.data - a.data; });   // mais recentes primeiro

const conteudo =
  "/* Gerado por atualizar-videos. Não edites à mão. */\n" +
  "window.VIDEOS = " + JSON.stringify(lista.map(function (v) {
    return { ficheiro: v.ficheiro, titulo: v.titulo, poster: v.poster };
  }), null, 2) + ";\n";
fs.writeFileSync(SAIDA, conteudo, "utf8");

console.log("");
console.log("Vídeos encontrados: " + lista.length);
lista.forEach(function (v) {
  let aviso = "";
  if (v.mb > LIMITE_MB) aviso += "  <-- AVISO: acima de " + LIMITE_MB + " MB, o Cloudflare Pages não aceita este ficheiro";
  const ext = path.extname(v.ficheiro).toLowerCase();
  if (ext === ".mov" || ext === ".mkv") aviso += "  <-- pode não tocar em todos os browsers (usa MP4 H.264)";
  console.log(" - " + v.ficheiro + " (" + v.mb.toFixed(1) + " MB)" + aviso);
});
console.log("");
console.log("Lista atualizada: galeria/lista.js");
