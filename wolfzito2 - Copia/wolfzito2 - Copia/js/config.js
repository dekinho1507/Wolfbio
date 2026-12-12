/* =====================================================================
   AJUSTES DO SITE  (aqui mudas nomes, links, menu e redes sociais)
   ===================================================================== */
const CONFIG = {
  petalas: 1,      // quantidade de pétalas (0.5 = metade, 2 = o dobro)
  vento: 1,        // força do vento (0 = sem vento, 2 = muito forte)
  raioRato: 70,    // tamanho da "bolha" do rato que empurra as pétalas
  arvore: true     // false = esconde os ramos de sakura
};

const SITE = {
  autor: "Wolfzito",                              // nome que aparece nos direitos autorais
  discordNome: "Wolfzito",                        // nome do teu Discord
  discordLink: "https://discord.gg/TZ3jkkPV2h",   // convite do Discord
  moeda: "EUR",                                   // moeda dos preços: "EUR" (euro), "USD" (dólar), "JPY" (iene) ou "BRL" (real)
                                                  // (pode mudar por produto com o campo "moeda")

  /* Menu de páginas (aparece no topo de todas as páginas).
     Para uma página nova, junta uma linha: { nome: "Nome", link: "ficheiro.html" } */
  paginas: [
    { nome: "Assets Wolf", link: "index.html" },
    { nome: "Redes Sociais",  link: "seguidores.html" }
  ],

  /* Redes sociais: aparecem no rodapé e na página "Seguidores".
     Campos de cada rede:
       nome         nome da rede
       link         endereço do teu perfil (vazio = aparece riscado com "Em Breve")
       seguidores   número de seguidores, ex.: 12500 (opcional, aparece na página Seguidores)
       utilizador   ex.: "@wolfzito_" (opcional)
       rotulo       texto por baixo do número, ex.: "subscritores" (opcional)
       textoBotao   texto do botão, ex.: "Seguir" (opcional)
       cor          cor de destaque em hexadecimal (opcional) */
  sociais: [
    { nome: "Instagram", link: "https://www.instagram.com/wolfzito_vr/", utilizador: "@wolfzito_vr" /*, seguidores: 0 */ },
    { nome: "TikTok",    link: "https://www.tiktok.com/@wolfzito_",      utilizador: "@wolfzito_"   /*, seguidores: 0 */ },
    { nome: "YouTube",   link: "" },
    { nome: "Twitter",   link: "" }
  ],

  /* Data em que atualizaste os números de seguidores, ex.: "11/12/2026" (opcional) */
  seguidoresAtualizadoEm: "",

  /* Onde estão os vídeos. Vazio = pasta "galeria/" do próprio site.
     Se os vídeos estiverem alojados noutro sítio, põe o endereço da pasta,
     ex.: "https://videos.o-teu-dominio.com/" */
  galeriaBase: ""
};
