/**
 * gen_icons.js — gera os ícones PNG (fundo transparente, traço branco) usados
 * pelo deck_builder.js. O conjunto abaixo já cobre a maioria dos decks de
 * insights de negócio e vem PRONTO em assets/icons/ — normalmente você NÃO
 * precisa rodar este script.
 *
 * Rode de novo só se precisar de um ícone que não está no conjunto padrão:
 * adicione o nome ao objeto ICONS (o nome do ícone no pacote react-icons/fi,
 * https://react-icons.github.io/react-icons/icons/fi/) e rode:
 *
 *   node scripts/gen_icons.js [--outdir assets/icons]
 *
 * ATENÇÃO ao gotcha que já mordeu essa skill uma vez: renderize a saída de
 * ReactDOMServer diretamente com sharp, SEM reescrever a tag <svg> ou trocar
 * o viewBox manualmente. Os ícones do react-icons vêm com viewBox="0 0 24 24"
 * — se você envolver a saída numa <svg viewBox="0 0 256 256"> própria, os
 * paths ficam minúsculos no canto superior esquerdo (fica só um pontinho).
 * Deixe o componente controlar seu próprio SVG completo.
 */
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");
const Fi = require("react-icons/fi");

// Conjunto padrão — cobre alerta/risco, crescimento/queda, foco, estrutura,
// conteúdo, link/rede, velocidade, confirmação, dados, busca, pessoas,
// dinheiro, tempo, comunicação, e ações genéricas.
const ICONS = {
  alert: "FiAlertTriangle",
  trend: "FiTrendingUp",
  trendDown: "FiTrendingDown",
  target: "FiTarget",
  layers: "FiLayers",
  file: "FiFileText",
  link: "FiLink2",
  zap: "FiZap",
  check: "FiCheckCircle",
  bar: "FiBarChart2",
  pie: "FiPieChart",
  search: "FiSearch",
  users: "FiUsers",
  dollar: "FiDollarSign",
  clock: "FiClock",
  calendar: "FiCalendar",
  mail: "FiMail",
  globe: "FiGlobe",
  shield: "FiShield",
  star: "FiStar",
  arrowRight: "FiArrowRight",
  filter: "FiFilter",
  database: "FiDatabase",
  settings: "FiSettings",
  eye: "FiEye",
  download: "FiDownload",
  flag: "FiFlag",
  compass: "FiCompass",
};

async function run() {
  const outIdx = process.argv.indexOf("--outdir");
  const outdir = outIdx > -1 ? process.argv[outIdx + 1] : path.join(__dirname, "..", "assets", "icons");
  fs.mkdirSync(outdir, { recursive: true });

  for (const [name, componentName] of Object.entries(ICONS)) {
    const Icon = Fi[componentName];
    if (!Icon) {
      console.warn(`skip ${name}: ${componentName} não existe em react-icons/fi`);
      continue;
    }
    // size 256 fica nítido mesmo em ícones grandes de slide de título.
    const svg = ReactDOMServer.renderToStaticMarkup(
      React.createElement(Icon, { size: 256, color: "#FFFFFF" })
    );
    await sharp(Buffer.from(svg)).png().toFile(path.join(outdir, `${name}.png`));
    console.log("gerado:", name);
  }
}

run();
