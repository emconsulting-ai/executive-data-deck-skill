# Executive Data Deck Skill

> Monta apresentações executivas (.pptx) de insights de dados com padrão visual escuro/verde: cards de estatística, gráficos nativos, tabelas e recomendações.

**Apresentações · Data storytelling** · Open source por [Movimento.ai](https://www.movimento.ai)

*English:* Builds executive .pptx decks of data insights in a dark/green visual standard: big-stat cards, native charts, comparison tables and recommendations.

## O que faz

- Construtor de deck em Node com pptxgenjs (`scripts/deck_builder.js`)
- Biblioteca de ícones e guia de estilo
- Gráficos nativos editáveis no PowerPoint

## Como usar

Este repositório é uma **Agent Skill** (formato `SKILL.md`), pronta para o Claude e outros agentes compatíveis.

1. Baixe o repositório como `.zip` (ou `git clone`).
2. No Claude, adicione a pasta como skill (Configurações → Capabilities → Skills), ou copie para `~/.claude/skills/` no Claude Code.
3. Peça a tarefa em linguagem natural; a skill é acionada pela descrição no `SKILL.md`.

Os scripts também rodam isoladamente; veja o `SKILL.md` para os comandos e dependências.

## Arquivos

- `SKILL.md`
- `references/guia-de-estilo.md`
- `scripts/deck_builder.js`
- `scripts/gen_icons.js`

## Privacidade

Todos os exemplos, parâmetros e nomes deste repositório são fictícios ou foram anonimizados. Nenhum dado de cliente está incluído. Substitua os campos de exemplo (`Seu Nome`, `Sua Empresa`, `CLIENTE EXEMPLO`) pelos seus.

## Sobre a Movimento.ai

A [Movimento.ai](https://www.movimento.ai) é uma consultoria de estratégia e implementação de IA: assessment, governança, agentes, skills e treinamento. Quer adaptar esta skill para a sua operação? [Agende uma conversa](https://calendly.com/eniomoraes/30min).

## Licença

[MIT](LICENSE) © 2026 Movimento.ai
