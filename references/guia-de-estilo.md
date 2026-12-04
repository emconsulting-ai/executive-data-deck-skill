# Guia de estilo — apresentação executiva de dados

Este documento explica o **porquê** de cada escolha visual do
`deck_builder.js`, para que adaptações mantenham a identidade em vez de
virarem um deck genérico. Se só precisa saber *como chamar* as funções,
veja os exemplos no SKILL.md — este arquivo é para quando for adaptar algo.

## Paleta

Verde (`27AE60`) sobre fundo quase-preto (`121815`) e branco. Verde é usado
com moderação — nunca em blocos grandes de fundo, só em: números grandes de
destaque, círculos de ícone, uma barra de gráfico, cards de "achado
positivo". Isso segue a regra de "um cor domina, uma é o acento": aqui o
preto/branco domina (~70%), o verde é o acento (~10-15%), cinza neutro
preenche o resto.

Por que essa paleta e não outra: verde remete a crescimento/dados/"sinal
verde para agir", que é o tom de um documento que deve terminar em decisão.
Também é a identidade visual consistente da movimento.ai em outros
materiais (propostas, conteúdo de redes sociais) — usar aqui mantém
reconhecimento entre os diferentes tipos de entregável da consultoria.

**Trocando a paleta para outro cliente/tema:** troque o objeto inteiro (via
`palette: {...}` em cada função), nunca uma cor isolada — `accent`,
`accentDark` e `accentTint` precisam manter a mesma relação de contraste
entre si ou os cards de "achado positivo" ficam ilegíveis.

## Tipografia

`Cambria` (serifada) para títulos, `Calibri` (sem serifa) para corpo. As
duas estão na lista de fontes seguras da skill `pptx` — renderizam
fielmente tanto na pré-visualização (LibreOffice) quanto no PowerPoint real
do usuário, então o controle de overflow de texto que você faz durante a
QA visual é confiável. Não troque por fontes fora dessa lista sem adicionar
folga extra (~10%) nas caixas de texto.

## Motivo visual: círculos de ícone

O elemento repetido em todo o deck é o **ícone branco dentro de um círculo
verde**. Aparece nos cards de estatística (slide 2), nas linhas de
recomendação (slide de recomendações) e como decoração (os círculos verdes
translúcidos no canto das capas escuras são a mesma forma, sem o ícone).

Isso é proposital: a skill `pptx` (guia geral de design) instrui a nunca
usar barra/faixa de cor como elemento decorativo — então este template usa
círculos como motivo em vez disso. Ao adicionar um slide novo ao padrão,
prefira reutilizar o círculo de ícone a inventar um elemento decorativo
novo.

## Estrutura clara/escura ("sanduíche")

Capa e encerramento são escuros; os slides de conteúdo (dados, gráficos,
recomendações) são claros. Isso não é aleatório — fundo escuro sinaliza
"abertura/fechamento" e reduz fadiga visual em slides de leitura densa
(gráficos, tabelas), que ficam mais legíveis em fundo claro. O slide de
"oportunidade operacional" (`addDarkStatsSlide`) é a exceção deliberada:
uso fundo escuro no MEIO do deck para marcar visualmente que aquele slide é
o ponto de maior urgência/ação — o contraste de cor sinaliza importância
sem precisar dizer "atenção" no texto.

## Por que nunca uma linha decorativa sob o título

Uma versão inicial deste template usava uma linha fina sob o subtítulo da
capa e do encerramento. Foi removida: é um padrão reconhecidamente
associado a decks gerados por IA (junto com faixas/barras de cor nas
bordas), então evite reintroduzir esse elemento — use espaço em branco para
separar blocos, não linhas.

## O gotcha de decimal que já causou retrabalho

Gráficos nativos do pptxgenjs formatam números segundo o *locale* de quem
gera o arquivo, não do idioma do texto do slide. Sem cuidado, "7,48" sai
como "7.48" (ponto em vez de vírgula) mesmo num deck inteiramente em
português. `brNumberFormat()` em `deck_builder.js` já resolve isso
prefixando o código de formato com `[$-416]` (locale pt-BR) — é por isso
que toda função de gráfico neste módulo passa por esse helper em vez de
escrever `dataLabelFormatCode` na mão. Se um dia precisar de um gráfico
fora das funções prontas, replique esse prefixo — não escreva `"0.00"` cru.

## Quando NÃO usar este template

Este padrão visual foi desenhado para **decks de insights orientados a
dados** (uma análise vira um deck de 6-10 slides para um decisor decidir
algo). Não é o padrão certo para: apresentações de treinamento/aula (use
uma skill de aulas), propostas comerciais (use
`movimento-ai-proposta`, que é .docx, não .pptx), ou decks muito longos
(20+ slides) — a partir de um certo tamanho, a variedade de layout que este
kit oferece (7 tipos de slide) fica repetitiva; nesse caso desenhe layouts
adicionais ad hoc seguindo os princípios gerais da skill `pptx`, não force
tudo nos 7 moldes daqui.
