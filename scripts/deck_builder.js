/**
 * deck_builder.js — kit de slides do padrão "apresentação executiva de
 * dados" (capa escura, cards de estatística, gráfico + card de leitura,
 * recomendações em ícone-círculo, encerramento escuro).
 *
 * Isto NÃO é um script que você roda direto — é um módulo que você importa
 * e chama slide a slide, passando o CONTEÚDO real (números já calculados,
 * nunca inventados). Ver SKILL.md para o fluxo completo e
 * references/guia-de-estilo.md para o raciocínio por trás de cada escolha
 * visual (por que essas cores, por que esse motivo de ícone, etc.).
 *
 * Uso típico:
 *
 *   const pptxgen = require("pptxgenjs");
 *   const D = require("<skill>/scripts/deck_builder");
 *
 *   const pres = D.createPresentation();
 *   D.addTitleSlide(pres, { kicker: "...", title: "...", subtitle: "..." });
 *   D.addStatSummarySlide(pres, { title: "...", stats: [...] });
 *   // ...demais slides...
 *   pres.writeFile({ fileName: "saida.pptx" }).then(() => console.log("ok"));
 *
 * Depois de gerar: sempre rode scripts/office/validate.py (da skill pptx) e
 * a QA visual (converter pra imagem e olhar cada slide) antes de entregar —
 * esta lib não valida overflow de texto por você.
 */
const path = require("path");

const DEFAULT_ICONS_DIR = path.join(__dirname, "..", "assets", "icons");

// ---------------------------------------------------------------------
// Paleta e tipografia padrão. Veja references/guia-de-estilo.md para o
// porquê de cada escolha. Passe `palette: { ...PALETTE, accent: 'XXXXXX' }`
// em qualquer função para adaptar a um cliente/tema diferente sem perder a
// estrutura — mas troque a paleta inteira de uma vez (accent + accentDark +
// accentTint juntos), nunca só uma cor isolada, para manter contraste.
// ---------------------------------------------------------------------
const PALETTE = {
  dark: "121815", // fundo escuro (capa, encerramento, slide de "stat" de impacto)
  dark2: "1B241F", // painel um pouco mais claro sobre o fundo escuro
  accent: "27AE60", // cor de destaque primária (verde) — use com moderação, não em blocos grandes
  accentDark: "1E8449", // texto/números grandes sobre fundo claro
  accentTint: "E9F7EF", // fundo de card "achado positivo"
  ink: "1A1F1C", // texto de corpo sobre fundo claro
  muted: "6B7770", // texto secundário
  white: "FFFFFF",
  cardBg: "F4F6F5", // fundo de card neutro
  line: "DCE3DF", // bordas sutis
  warnBg: "FDF2E3", // fundo de card "atenção/anomalia"
  warnText: "8A5A0F", // título do card de atenção
  warnTextBody: "5C4310", // corpo do card de atenção
};

const FONTS = { head: "Cambria", body: "Calibri" };

const W = 13.333, H = 7.5, MARGIN = 0.6;

function createPresentation() {
  const pptxgen = require("pptxgenjs");
  const pres = new pptxgen();
  pres.defineLayout({ name: "WIDE", width: W, height: H });
  pres.layout = "WIDE";
  return pres;
}

function icon(name, iconsDir) {
  return path.join(iconsDir || DEFAULT_ICONS_DIR, `${name}.png`);
}

// Código de formato numérico com prefixo de locale pt-BR ([$-416]) — sem
// isso, PowerPoint/LibreOffice podem renderizar decimais com PONTO em vez
// de VÍRGULA dependendo do locale de quem gerou o arquivo. Isso já mordeu
// esta skill uma vez (gráfico mostrando "7.48" numa apresentação em
// português) — sempre use este helper para dataLabelFormatCode, nunca um
// formato "0.00" cru.
function brNumberFormat(decimals = 2, suffix = "") {
  const zeros = "0".repeat(Math.max(1, decimals));
  const dec = decimals > 0 ? `.${zeros}` : "";
  return `[$-416]0${dec}${suffix ? `"${suffix}"` : ""}`;
}

// ---------------------------------------------------------------------
// 1. Capa
// ---------------------------------------------------------------------
function addTitleSlide(pres, opts) {
  const p = { palette: PALETTE, iconsDir: DEFAULT_ICONS_DIR, ...opts };
  const c = p.palette;
  const s = pres.addSlide();
  s.background = { color: c.dark };

  s.addShape("ellipse", { x: 10.6, y: -1.4, w: 4.2, h: 4.2, fill: { color: c.accentDark, transparency: 78 }, line: { type: "none" } });
  s.addShape("ellipse", { x: -1.2, y: 5.0, w: 3.6, h: 3.6, fill: { color: c.accentDark, transparency: 78 }, line: { type: "none" } });

  if (p.kicker) {
    s.addText(p.kicker.toUpperCase(), {
      x: MARGIN, y: 2.15, w: 9, h: 0.4, isTextBox: true,
      fontFace: FONTS.body, fontSize: 13, color: c.accent, bold: true, charSpacing: 2,
    });
  }

  s.addText(p.title, {
    x: MARGIN, y: 2.6, w: 10.8, h: 2.0, isTextBox: true,
    fontFace: FONTS.head, fontSize: 40, color: c.white, bold: true, lineSpacingMultiple: 1.08,
  });

  if (p.subtitle) {
    s.addText(p.subtitle, {
      x: MARGIN, y: 4.55, w: 9.8, h: 0.7, isTextBox: true,
      fontFace: FONTS.body, fontSize: 15, color: "B9C4BE", italic: true,
    });
  }

  if (p.preparedFor) {
    s.addText([
      { text: "Preparado para: ", options: { color: "8A968F", bold: false } },
      { text: p.preparedFor, options: { color: c.white, bold: true } },
    ], { x: MARGIN, y: 6.55, w: 8, h: 0.4, isTextBox: true, fontFace: FONTS.body, fontSize: 12.5 });
  }
  if (p.footer) {
    s.addText(p.footer, {
      x: MARGIN, y: 6.9, w: 8, h: 0.35, isTextBox: true, fontFace: FONTS.body, fontSize: 11, color: "6B776F",
    });
  }
  return s;
}

// ---------------------------------------------------------------------
// 2. Sumário executivo — 3 ou 4 cards de estatística grande
// stats: [{ big, label, sub, icon }]
// ---------------------------------------------------------------------
function addStatSummarySlide(pres, opts) {
  const p = { palette: PALETTE, iconsDir: DEFAULT_ICONS_DIR, ...opts };
  const c = p.palette;
  const s = pres.addSlide();
  s.background = { color: c.white };

  s.addText(p.title, {
    x: MARGIN, y: 0.45, w: 11.5, h: 0.6, isTextBox: true,
    fontFace: FONTS.head, fontSize: 30, color: c.ink, bold: true,
  });
  if (p.subtitle) {
    s.addText(p.subtitle, {
      x: MARGIN, y: 1.05, w: 11.5, h: 0.5, isTextBox: true,
      fontFace: FONTS.body, fontSize: 13.5, color: c.muted,
    });
  }

  const stats = p.stats || [];
  const n = stats.length;
  const contentW = W - 2 * MARGIN;
  const gap = 0.28;
  const cardW = (contentW - (n - 1) * gap) / n;
  const y = 1.85, cardH = 3.55;

  stats.forEach((st, i) => {
    const x = MARGIN + i * (cardW + gap);
    s.addShape("roundRect", { x, y, w: cardW, h: cardH, rectRadius: 0.1, fill: { color: c.cardBg }, line: { color: c.line, width: 1 } });
    if (st.icon) {
      s.addShape("ellipse", { x: x + cardW / 2 - 0.34, y: y + 0.32, w: 0.68, h: 0.68, fill: { color: c.accent }, line: { type: "none" } });
      s.addImage({ path: icon(st.icon, p.iconsDir), x: x + cardW / 2 - 0.19, y: y + 0.47, w: 0.38, h: 0.38 });
    }
    s.addText(st.big, {
      x: x + 0.1, y: y + 1.2, w: cardW - 0.2, h: 0.75, isTextBox: true,
      fontFace: FONTS.head, fontSize: 34, color: c.accentDark, bold: true, align: "center",
    });
    s.addText(st.label, {
      x: x + 0.18, y: y + 2.0, w: cardW - 0.36, h: 0.7, isTextBox: true,
      fontFace: FONTS.body, fontSize: 12.5, color: c.ink, bold: true, align: "center", lineSpacingMultiple: 1.05,
    });
    if (st.sub) {
      s.addText(st.sub, {
        x: x + 0.18, y: y + 2.75, w: cardW - 0.36, h: 0.7, isTextBox: true,
        fontFace: FONTS.body, fontSize: 10, color: c.muted, align: "center", lineSpacingMultiple: 1.1,
      });
    }
  });

  if (p.footnote) {
    s.addText(p.footnote, {
      x: MARGIN, y: 5.7, w: 11.5, h: 0.5, isTextBox: true,
      fontFace: FONTS.body, fontSize: 12.5, italic: true, color: c.muted,
    });
  }
  return s;
}

// ---------------------------------------------------------------------
// 3. Gráfico (bar ou line) + até 2 cards de leitura ao lado
// chart: { type: 'bar'|'line', labels, values, valueSuffix, decimals, maxVal, axisTitle }
// notes: [{ tone: 'accent'|'neutral'|'warning', heading, body }]  (1-2 itens)
// ---------------------------------------------------------------------
function addChartInsightSlide(pres, opts) {
  const p = { palette: PALETTE, iconsDir: DEFAULT_ICONS_DIR, ...opts };
  const c = p.palette;
  const s = pres.addSlide();
  s.background = { color: c.white };

  s.addText(p.title, {
    x: MARGIN, y: 0.45, w: 11.6, h: 0.6, isTextBox: true,
    fontFace: FONTS.head, fontSize: 25, color: c.ink, bold: true,
  });
  if (p.subtitle) {
    s.addText(p.subtitle, {
      x: MARGIN, y: 1.02, w: 9.5, h: 0.4, isTextBox: true,
      fontFace: FONTS.body, fontSize: 13, color: c.muted,
    });
  }

  const hasNotes = p.notes && p.notes.length > 0;
  const chartW = hasNotes ? 7.5 : W - 2 * MARGIN;
  const ch = p.chart;
  const decimals = ch.decimals != null ? ch.decimals : 1;
  const chartData = [{ name: ch.seriesName || "Valor", labels: ch.labels, values: ch.values }];

  const baseChartOpts = {
    x: MARGIN, y: 1.65, w: chartW, h: 4.55,
    chartColors: [c.accent],
    showTitle: false,
    showLegend: false,
    showValue: true,
    dataLabelColor: c.ink,
    dataLabelFontSize: 12,
    dataLabelFontBold: true,
    dataLabelFormatCode: brNumberFormat(decimals, ch.valueSuffix || ""),
    catAxisLabelColor: c.muted,
    catAxisLabelFontSize: 11,
    valGridLine: ch.type === "line" ? { style: "none" } : { color: c.line, size: 0.75 },
    catGridLine: { style: "none" },
    plotArea: { fill: { color: c.white } },
  };
  if (ch.axisTitle) {
    baseChartOpts.catAxisTitle = ch.axisTitle;
    baseChartOpts.showCatAxisTitle = true;
    baseChartOpts.catAxisTitleColor = c.muted;
    baseChartOpts.catAxisTitleFontSize = 11;
  }

  if (ch.type === "line") {
    s.addChart(pres.ChartType.line, chartData, {
      ...baseChartOpts,
      lineSize: 3,
      lineSmooth: false,
      lineDataSymbol: "circle",
      lineDataSymbolSize: 7,
      dataLabelPosition: "t",
      valAxisHidden: true,
    });
  } else {
    s.addChart(pres.ChartType.bar, chartData, {
      ...baseChartOpts,
      barDir: "col",
      dataLabelPosition: "outEnd",
      valAxisMaxVal: ch.maxVal,
      valAxisLabelColor: c.muted,
      valAxisLabelFontSize: 10,
    });
  }

  if (hasNotes) {
    const noteX = MARGIN + chartW + 0.55, noteW = W - MARGIN - noteX;
    let y = 1.65;
    const toneStyle = {
      accent: { bg: c.accentTint, headColor: c.accentDark, bodyColor: c.ink },
      warning: { bg: c.warnBg, headColor: c.warnText, bodyColor: c.warnTextBody },
      neutral: { bg: c.cardBg, headColor: c.ink, bodyColor: c.muted, border: c.line },
    };
    p.notes.forEach((note) => {
      const style = toneStyle[note.tone || "neutral"];
      const cardH = note.body ? 2.15 : 1.35;
      s.addShape("roundRect", {
        x: noteX, y, w: noteW, h: cardH, rectRadius: 0.08,
        fill: { color: style.bg }, line: style.border ? { color: style.border, width: 1 } : { type: "none" },
      });
      s.addText(note.heading, {
        x: noteX + 0.22, y: y + 0.2, w: noteW - 0.44, h: 0.55, isTextBox: true,
        fontFace: FONTS.body, fontSize: 13.5, bold: true, color: style.headColor, lineSpacingMultiple: 1.1,
      });
      if (note.body) {
        s.addText(note.body, {
          x: noteX + 0.22, y: y + 0.72, w: noteW - 0.44, h: cardH - 0.9, isTextBox: true,
          fontFace: FONTS.body, fontSize: 11, color: style.bodyColor, lineSpacingMultiple: 1.18,
        });
      }
      y += cardH + 0.3;
    });
  }
  return s;
}

// ---------------------------------------------------------------------
// 4. Gráfico + tabela + card de leitura (para comparar categorias)
// chart: { labels, values, decimals, valueSuffix }
// table: { headers: [...], rows: [[...], ...] }   (primeira coluna alinhada à esquerda, resto centralizado)
// callout: { heading, body }
// ---------------------------------------------------------------------
function addChartTableSlide(pres, opts) {
  const p = { palette: PALETTE, iconsDir: DEFAULT_ICONS_DIR, ...opts };
  const c = p.palette;
  const s = pres.addSlide();
  s.background = { color: c.white };

  s.addText(p.title, {
    x: MARGIN, y: 0.45, w: 11.6, h: 0.6, isTextBox: true,
    fontFace: FONTS.head, fontSize: 25, color: c.ink, bold: true,
  });
  if (p.subtitle) {
    s.addText(p.subtitle, {
      x: MARGIN, y: 1.02, w: 9.5, h: 0.4, isTextBox: true,
      fontFace: FONTS.body, fontSize: 13, color: c.muted,
    });
  }

  const ch = p.chart;
  const decimals = ch.decimals != null ? ch.decimals : 2;
  s.addChart(pres.ChartType.bar, [{ name: ch.seriesName || "Valor", labels: ch.labels, values: ch.values }], {
    x: MARGIN, y: 1.7, w: 5.9, h: 4.5,
    barDir: "col",
    chartColors: [c.accent],
    showTitle: false, showLegend: false, showValue: true,
    dataLabelPosition: "outEnd", dataLabelColor: c.ink, dataLabelFontSize: 12, dataLabelFontBold: true,
    dataLabelFormatCode: brNumberFormat(decimals, ch.valueSuffix || ""),
    catAxisLabelColor: c.muted, catAxisLabelFontSize: 12,
    valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" },
    plotArea: { fill: { color: c.white } },
  });

  const tableX = 7.15, tableW = W - MARGIN - tableX, tableY = 1.7;
  const headerRow = p.table.headers.map((h, j) => ({
    text: h, options: { bold: true, color: c.white, fill: { color: c.dark }, fontFace: FONTS.body, fontSize: 11.5, align: j === 0 ? "left" : "center" },
  }));
  const bodyRows = p.table.rows.map((r, i) => r.map((cell, j) => ({
    text: String(cell),
    options: {
      fontFace: FONTS.body, fontSize: 11.5, color: c.ink,
      align: j === 0 ? "left" : "center",
      fill: { color: i % 2 === 0 ? c.white : c.cardBg },
      bold: j === 0,
    },
  })));
  s.addTable([headerRow, ...bodyRows], {
    x: tableX, y: tableY, w: tableW,
    border: { type: "solid", color: c.line, pt: 0.75 },
    autoPage: false, rowH: 0.55,
  });

  if (p.callout) {
    const calloutY = tableY + 0.55 * (bodyRows.length + 1) + 0.25;
    s.addShape("roundRect", { x: tableX, y: calloutY, w: tableW, h: 1.45, rectRadius: 0.08, fill: { color: c.accentTint }, line: { type: "none" } });
    const runs = typeof p.callout.body === "string"
      ? [{ text: p.callout.body, options: { color: c.ink } }]
      : p.callout.body; // permite passar runs já formatados (ex.: destacar um termo em negrito/verde)
    s.addText(runs, { x: tableX + 0.25, y: calloutY + 0.17, w: tableW - 0.5, h: 1.1, isTextBox: true, fontFace: FONTS.body, fontSize: 11.5, lineSpacingMultiple: 1.18 });
  }
  return s;
}

// ---------------------------------------------------------------------
// 5. Slide escuro de estatísticas de impacto ("oportunidade operacional")
// stats: [{ big, label }]  (2 ou 3 itens)
// ---------------------------------------------------------------------
function addDarkStatsSlide(pres, opts) {
  const p = { palette: PALETTE, iconsDir: DEFAULT_ICONS_DIR, ...opts };
  const c = p.palette;
  const s = pres.addSlide();
  s.background = { color: c.dark };

  s.addShape("ellipse", { x: 10.9, y: 4.6, w: 3.6, h: 3.6, fill: { color: c.accentDark, transparency: 80 }, line: { type: "none" } });

  if (p.kicker) {
    s.addText(p.kicker.toUpperCase(), {
      x: MARGIN, y: 0.6, w: 9, h: 0.4, isTextBox: true,
      fontFace: FONTS.body, fontSize: 13, color: c.accent, bold: true, charSpacing: 2,
    });
  }
  s.addText(p.title, {
    x: MARGIN, y: 1.05, w: 10.8, h: 1.5, isTextBox: true,
    fontFace: FONTS.head, fontSize: 28, color: c.white, bold: true, lineSpacingMultiple: 1.12,
  });

  const stats = p.stats || [];
  const n = stats.length;
  const contentW = W - 2 * MARGIN;
  const gap = 0.4;
  const cardW = (contentW - (n - 1) * gap) / n;
  const y = 3.05, cardH = 2.4;
  stats.forEach((st, i) => {
    const x = MARGIN + i * (cardW + gap);
    s.addShape("roundRect", { x, y, w: cardW, h: cardH, rectRadius: 0.1, fill: { color: c.dark2 }, line: { color: "2C3A33", width: 1 } });
    s.addText(st.big, {
      x: x + 0.2, y: y + 0.3, w: cardW - 0.4, h: 0.9, isTextBox: true,
      fontFace: FONTS.head, fontSize: 32, color: c.accent, bold: true,
    });
    s.addText(st.label, {
      x: x + 0.2, y: y + 1.25, w: cardW - 0.4, h: 1.0, isTextBox: true,
      fontFace: FONTS.body, fontSize: 12.5, color: "C9D3CD", lineSpacingMultiple: 1.2,
    });
  });

  if (p.bodyText) {
    s.addText(p.bodyText, {
      x: MARGIN, y: 5.75, w: 10.6, h: 1.3, isTextBox: true,
      fontFace: FONTS.body, fontSize: 13, italic: true, color: "9DAAA3", lineSpacingMultiple: 1.25,
    });
  }
  return s;
}

// ---------------------------------------------------------------------
// 6. Recomendações — até 6 itens em 2 colunas, ícone em círculo + texto
// items: [{ icon, title, desc }]
// ---------------------------------------------------------------------
function addRecommendationsSlide(pres, opts) {
  const p = { palette: PALETTE, iconsDir: DEFAULT_ICONS_DIR, ...opts };
  const c = p.palette;
  const s = pres.addSlide();
  s.background = { color: c.white };

  s.addText(p.title, {
    x: MARGIN, y: 0.5, w: 11, h: 0.6, isTextBox: true,
    fontFace: FONTS.head, fontSize: 28, color: c.ink, bold: true,
  });
  if (p.subtitle) {
    s.addText(p.subtitle, {
      x: MARGIN, y: 1.1, w: 9.5, h: 0.4, isTextBox: true,
      fontFace: FONTS.body, fontSize: 13, color: c.muted,
    });
  }

  const items = p.items || [];
  const colW = (W - 2 * MARGIN - 0.5) / 2, gapX = 0.5, rowH = 1.55, startY = 1.75;
  const perCol = Math.ceil(items.length / 2);
  items.forEach((r, i) => {
    const col = i < perCol ? 0 : 1;
    const rowInCol = col === 0 ? i : i - perCol;
    const x = MARGIN + col * (colW + gapX);
    const y = startY + rowInCol * (rowH + 0.18);

    if (r.icon) {
      s.addShape("ellipse", { x, y: y + 0.05, w: 0.55, h: 0.55, fill: { color: c.accent }, line: { type: "none" } });
      s.addImage({ path: icon(r.icon, p.iconsDir), x: x + 0.11, y: y + 0.16, w: 0.33, h: 0.33 });
    }
    const textX = r.icon ? x + 0.75 : x;
    const textW = r.icon ? colW - 0.75 : colW;
    s.addText(r.title, {
      x: textX, y: y - 0.02, w: textW, h: 0.4, isTextBox: true,
      fontFace: FONTS.body, fontSize: 14, bold: true, color: c.ink,
    });
    s.addText(r.desc, {
      x: textX, y: y + 0.38, w: textW, h: rowH - 0.4, isTextBox: true,
      fontFace: FONTS.body, fontSize: 11, color: c.muted, lineSpacingMultiple: 1.22,
    });
  });
  return s;
}

// ---------------------------------------------------------------------
// 7. Encerramento
// ---------------------------------------------------------------------
function addClosingSlide(pres, opts) {
  const p = { palette: PALETTE, iconsDir: DEFAULT_ICONS_DIR, ...opts };
  const c = p.palette;
  const s = pres.addSlide();
  s.background = { color: c.dark };

  s.addShape("ellipse", { x: -1.4, y: -1.4, w: 4.5, h: 4.5, fill: { color: c.accentDark, transparency: 80 }, line: { type: "none" } });

  s.addText(p.title, {
    x: MARGIN, y: 2.5, w: 10, h: 0.8, isTextBox: true,
    fontFace: FONTS.head, fontSize: 34, color: c.white, bold: true,
  });
  if (p.body) {
    s.addText(p.body, {
      x: MARGIN, y: 3.35, w: 9, h: 0.9, isTextBox: true,
      fontFace: FONTS.body, fontSize: 15, color: "B9C4BE", lineSpacingMultiple: 1.3,
    });
  }
  if (p.footer) {
    s.addText(p.footer, {
      x: MARGIN, y: 6.85, w: 8, h: 0.35, isTextBox: true, fontFace: FONTS.body, fontSize: 11, color: "6B776F",
    });
  }
  return s;
}

module.exports = {
  PALETTE, FONTS, createPresentation, icon, brNumberFormat,
  addTitleSlide, addStatSummarySlide, addChartInsightSlide,
  addChartTableSlide, addDarkStatsSlide, addRecommendationsSlide, addClosingSlide,
};
