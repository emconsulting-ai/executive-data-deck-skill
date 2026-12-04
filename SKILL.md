---
name: apresentacao-executiva-dados
description: Monta uma apresentação executiva (.pptx) de insights de dados no padrão visual escuro/verde já validado — capa e encerramento em fundo escuro, cards de estatística grande, gráficos nativos com card de leitura ao lado, tabela comparativa por categoria, slide de "oportunidade operacional" em destaque, e recomendações em ícone-círculo. Use esta skill sempre que o usuário pedir uma "apresentação executiva", "deck para diretoria/marketing/decisor", "pptx com os principais insights", "visão executiva em slides" ou pedir para transformar uma análise de dados (desta conversa ou de um arquivo) em slides — mesmo sem citar "movimento.ai" ou o nome do padrão visual. Dispare também quando o usuário disser para seguir "o modelo/estilo criado antes" para uma apresentação de dados. Não é para apresentações de treinamento/aula (use uma skill de aulas) nem para propostas comerciais (use proposal-generator-docx-skill).
---

# Apresentação executiva de dados (.pptx)

Kit de slides prontos (`scripts/deck_builder.js`) para montar um deck de
insights de dados no padrão visual escuro/verde: capa e encerramento
escuros, conteúdo em fundo claro, círculos de ícone como motivo visual,
gráficos nativos do PowerPoint com formatação numérica em pt-BR já
corrigida. Seu trabalho não é desenhar slide do zero — é escolher quais das
7 funções prontas usar, na ordem certa, preenchidas com números reais.

Esta skill produz o **deck**. Quando o pedido for por um documento de
leitura corrido (.docx), use a skill `analise-dados-insights` — as duas
compartilham o mesmo raciocínio analítico; se a análise já foi feita para
uma, reaproveite os números para a outra em vez de recalcular.

## Fluxo de trabalho

1. **Tenha os números prontos antes de abrir o pptxgenjs.** Se a análise
   ainda não foi feita nesta conversa, rode-a primeiro (ver skill
   `analise-dados-insights` — mesmo sem gerar o .docx, o script
   `exploratory_analysis.py` de lá já dá os números certos). Todo texto e
   valor no deck precisa vir de um cálculo real sobre a base, nunca de
   estimativa.

2. **Leia a skill `pptx`** (`/mnt/skills/public/pptx/SKILL.md`) se ainda
   não tiver o contexto desta sessão — ela cobre a mecânica geral
   (`pptxgenjs`, validação, conversão para imagem) que esta skill usa por
   baixo. `deck_builder.js` já resolve os gotchas mais comuns (layout wide,
   cores sem `#`, formatação numérica pt-BR) — mas overflow de texto e
   espaçamento ainda dependem da QA visual descrita lá.

3. **Escolha a sequência de slides pelos achados reais, não por um número
   fixo.** A sequência de referência abaixo cobre o caso comum de 4-6
   achados; encurte ou alongue conforme o que a análise realmente sustenta
   — um slide de "oportunidade operacional" sem um achado de desalinhamento
   real por trás fica forçado, é melhor omitir.

   | Ordem | Função | Quando usar |
   |---|---|---|
   | 1 | `addTitleSlide` | Sempre — capa |
   | 2 | `addStatSummarySlide` | Sempre — 3-4 números-chave que resumem a análise |
   | 3-5 | `addChartInsightSlide` | Um achado com 1 gráfico (barra ou linha) + 1-2 cards de leitura |
   | — | `addChartTableSlide` | Quando o achado é uma comparação entre categorias (linhas de tabela) |
   | — | `addDarkStatsSlide` | Um achado do tipo "oportunidade/risco operacional" que merece destaque visual no meio do deck |
   | penúltimo | `addRecommendationsSlide` | Sempre — cada recomendação ligada a um achado mostrado antes |
   | último | `addClosingSlide` | Sempre — encerramento |

4. **Monte o script.** Importe o módulo pelo caminho absoluto desta skill
   (funciona de qualquer diretório de trabalho, não precisa copiar
   arquivos — `deck_builder.js` resolve os ícones em `assets/icons/`
   relativos à própria localização):

   ```js
   const D = require("<caminho desta skill>/scripts/deck_builder");
   const pres = D.createPresentation();

   D.addTitleSlide(pres, {
     kicker: "Análise de X · Visão Executiva",
     title: "Título de efeito com a conclusão central",
     subtitle: "Escopo da análise em uma linha",
     preparedFor: "Time de Marketing",
     footer: "movimento.ai  ·  Análise de Dados",
   });

   D.addStatSummarySlide(pres, {
     title: "Sumário executivo",
     subtitle: "Uma frase de contexto.",
     stats: [
       { big: "54,3%", label: "das páginas têm ZERO cliques", sub: "5.121 de 9.439 páginas", icon: "alert" },
       // 3 ou 4 no total
     ],
   });

   D.addChartInsightSlide(pres, {
     title: "Título com a conclusão do gráfico",
     chart: { type: "bar", seriesName: "...", labels: [...], values: [...], valueSuffix: "%", decimals: 1 },
     notes: [{ tone: "accent", heading: "...", body: "..." }],
   });

   D.addRecommendationsSlide(pres, {
     title: "Recomendações para o time de X",
     items: [{ icon: "target", title: "...", desc: "..." }], // até 6
   });

   D.addClosingSlide(pres, { title: "Próximos passos", body: "...", footer: "movimento.ai  ·  Análise de Dados" });

   pres.writeFile({ fileName: "saida.pptx" }).then(() => console.log("done"));
   ```

   A assinatura completa de cada função (todos os campos aceitos, valores
   padrão) está comentada no topo de `scripts/deck_builder.js` — leia antes
   de usar uma função pela primeira vez. Ícones disponíveis em
   `assets/icons/` (nomes: alert, trend, trendDown, target, layers, file,
   link, zap, check, bar, pie, search, users, dollar, clock, calendar,
   mail, globe, shield, star, arrowRight, filter, database, settings, eye,
   download, flag, compass). Precisa de um ícone fora dessa lista? Rode
   `scripts/gen_icons.js` depois de adicionar o nome do componente
   `react-icons/fi` correspondente — não construa PNG de ícone na mão.

5. **Gere, valide e faça QA visual — nessa ordem, sempre:**

   ```bash
   node build_deck.js
   python3 /mnt/skills/public/pptx/scripts/office/validate.py saida.pptx
   python3 /mnt/skills/public/pptx/scripts/office/soffice.py --headless --convert-to pdf saida.pptx
   pdftoppm -jpeg -r 120 saida.pdf slide
   ```

   Depois **olhe cada imagem gerada** (ferramenta `view`) antes de
   entregar. `deck_builder.js` cuida da mecânica visual, mas não sabe se um
   título de duas linhas ficou apertado demais no seu conteúdo específico
   — isso só se vê olhando o resultado.

6. **Entregue o arquivo final** (não os scripts intermediários) via
   `present_files`, salvo em `/mnt/user-data/outputs`.

## Regras que não têm exceção

- **Nunca invente um número ou um achado.** Se a análise não sustenta 4
  achados, faça um deck mais curto — não preencha slide com generalidade.
- **Cada card/nota do deck carrega no máximo um achado**, sempre com o
  número exato ao lado. Um card sem número é opinião, não achado.
- **Sempre rode a QA visual antes de entregar** (passo 5) — nunca envie um
  `.pptx` sem ter olhado as imagens renderizadas de cada slide.
- **Não misture este padrão visual com outro no mesmo deck.** Se o pedido
  pedir um layout que as 7 funções não cobrem, prefira estender seguindo
  os princípios do `references/guia-de-estilo.md` a importar um layout de
  estilo diferente.

## Arquivos desta skill

- `scripts/deck_builder.js` — as 7 funções de slide, paleta e tipografia.
  Leia os comentários no topo do arquivo antes do primeiro uso.
- `scripts/gen_icons.js` — gera novos ícones (só roda se faltar um ícone).
- `assets/icons/*.png` — conjunto de 28 ícones já prontos.
- `references/guia-de-estilo.md` — o porquê de cada escolha visual (cores,
  motivo de ícone, tipografia, o gotcha de decimal pt-BR) — leia antes de
  adaptar a paleta ou adicionar um layout novo.
