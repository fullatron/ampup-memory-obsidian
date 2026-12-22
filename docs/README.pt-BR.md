# AmpUp Memory para Obsidian

[English](../README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) ·
[Español](README.es.md) · **Português** · [Français](README.fr.md) ·
[Deutsch](README.de.md) · [हिन्दी](README.hi.md)

Pergunte qualquer coisa ao seu segundo cérebro e receba respostas com links para as notas de onde elas vieram.

Muita gente usa o Obsidian como segundo cérebro: um só lugar para o que pensa, aprende, faz e guarda. O AmpUp Memory lê
esse lugar do jeito que você esperaria de um bom assistente, e guarda tudo na memória. O que quer que você mantenha no
seu cofre, dá para perguntar sobre isso:

- **O que aconteceu e quando**: notas diárias, diários, registros.
- **O que foi decidido e o que ainda está em aberto**: trabalho, projetos, reuniões, as pessoas com quem você trabalha.
- **O que você sabe sobre um assunto**: pesquisas, notas de leitura e de cursos, notas de literatura, um Zettelkasten.
- **O que você estava pensando**: ideias, rascunhos, planos e metas, e como eles mudaram.
- **O que você salvou**: artigos, recortes da web, posts, favoritos, chats de IA salvos.
- **Os detalhes da sua vida**: saúde, dinheiro, casa, viagens, família e amigos.

Ele também funciona cruzando tudo isso: "O que aprendi desde que comecei este projeto?", "O que planejei para este mês,
e o que aconteceu de fato?" ou simplesmente "O que minhas notas dizem sobre isso?"

Este plugin roda o **[AmpUp Memory](https://github.com/A79-ai/ampup-memory)**, um servidor de memória de código aberto,
na sua própria máquina. O AmpUp Memory transforma suas notas em fatos com data. Quando você faz uma pergunta, o plugin
busca nesses fatos e um modelo escreve a resposta, citando cada nota que usou.

> ⭐ Se isto for útil, [dê uma estrela ao AmpUp Memory no GitHub](https://github.com/A79-ai/ampup-memory). É o motor
> que faz a parte de lembrar.

## O que você pode fazer

- **Ask memory** (perguntar à memória): uma pergunta rápida, respondida a partir das suas notas, com `[[links]]` para
  as notas usadas.
- **Plan from memory (deep)** (planejar a partir da memória, a fundo): planos, comparações e resumos. A pergunta é
  dividida em várias buscas para que a resposta se apoie em muitas notas.
- **Memory chat** (chat com a memória): uma visualização de chat com histórico e perguntas de acompanhamento, em uma
  aba ou na barra lateral. Cada chat também é salvo como nota.
- **Only this folder** (só esta pasta): limita uma pergunta a uma pasta, como um projeto ou um curso.
- **👍 / 👎**: avalie uma resposta. O AmpUp Memory aprende com suas avaliações e dá ao modelo dicas curtas para
  perguntas parecidas no futuro.

### No que ele presta atenção

- **Coisas ditas de passagem.** "Comprei uma mesa com regulagem de altura hoje, como devo ajustar?" é lembrado como
  uma compra, não só como uma pergunta.
- **Mudanças ao longo do tempo.** Quando um dado muda (um emprego novo, um endereço novo, uma meta nova), vale o mais
  recente, e o antigo é mantido para que você possa perguntar o que mudou.
- **Datas.** "No fim de semana passado" e "duas semanas atrás" viram datas reais, então você pode perguntar o que
  aconteceu em março ou há quanto tempo algo aconteceu.
- **De quem é o fato.** O que você fez, o que outra pessoa disse em uma reunião e o que um assistente apenas sugeriu
  ficam separados.
- **Sugestões que combinam com você.** As dicas partem do que suas notas dizem que você já tem, faz ou está
  aprendendo, em vez de mandar você comprar algo que já tem.

Notas com `source`, `url`, `creator` ou `author` no frontmatter são tratadas como conteúdo salvo de outra pessoa:
os fatos delas são sobre os lugares e assuntos que abordam, não sobre você.

## Instalação

### 1. Instale o servidor do AmpUp Memory (uma vez só)

macOS ou Linux:

```sh
curl -fsSL https://raw.githubusercontent.com/A79-ai/ampup-memory/main/install.sh | sh
```

Ele instala o `ampup-memory` em `~/.local/bin`, onde o plugin procura. Se o plugin não o encontrar, ele abre estes
passos para você. Outras formas de instalar estão no
[README do AmpUp Memory](https://github.com/A79-ai/ampup-memory#other-ways-to-install).

### 2. Instale o plugin

- **Pelo Obsidian**: Settings → Community plugins → Browse → procure "AmpUp Memory". *(Em análise; até aparecer na
  lista, use o BRAT.)*
- **Com o [BRAT](https://github.com/TfTHacker/obsidian42-brat)**: adicione a URL deste repositório como plugin beta.
- **Manualmente**: baixe `main.js`, `manifest.json` e `styles.css` da
  [versão mais recente](../../../releases/latest) para `<your vault>/.obsidian/plugins/ampup-memory/` e ative o plugin.

### 3. Escolha um modelo

Settings → AmpUp Memory → Model:

| Provedor | O que você precisa |
|---|---|
| Claude API key | Uma chave de API da Anthropic |
| OpenAI-compatible | Uma chave e uma URL base da OpenAI, OpenRouter, Gemini ou qualquer API compatível |
| My signed-in Claude | A ferramenta de linha de comando `claude`, com login feito |

O mesmo modelo extrai os fatos das suas notas e escreve as respostas. Você pode definir um modelo mais barato para a
extração: um modelo pequeno (como o Claude Haiku) lendo as notas e um grande (como o Claude Opus) respondendo é a
combinação que usamos nos testes.

## Quão bem ele lembra

Testamos o plugin em dois benchmarks públicos de memória de longo prazo. Os benchmarks serviram para encontrar
lacunas, e cada correção foi escrita como uma regra geral para notas do dia a dia e depois conferida em perguntas que
nunca foram vistas durante o desenvolvimento.

**Configuração:** cada histórico de chat é salvo em um cofre como uma nota por conversa, e o plugin o lê exatamente
como leria o seu. O Claude Haiku 5.5 extrai os fatos, o Claude Opus 5.5 responde e o Claude Opus 5.5 avalia cada
resposta em relação à resposta de referência do benchmark. Medido em dezembro de 2026.

### LongMemEval

O [LongMemEval](https://github.com/xiaowu0162/LongMemEval) (LongMemEval-S) faz perguntas sobre o histórico de chat de
uma pessoa, com cerca de 50 conversas (cerca de 115.000 tokens) cada: fatos isolados, fatos espalhados por várias
conversas, datas e tempo, coisas que mudaram, preferências e perguntas que o histórico não consegue responder.

Na mesma amostra de 120 perguntas, com os mesmos modelos:

| Sistema | Acertos | Custo aprox. por pergunta |
|---|---|---|
| **AmpUp Memory para Obsidian** | **95.8%** (115/120) | **~$0.25** |
| Mem0 | 95.8% (115/120) | ~$0.38 |
| Histórico completo no prompt (sem memória) | 96.7% (116/120) | ~$0.50 |

Os três erram perguntas diferentes: o plugin acertou 3 que o Mem0 errou e errou 3 que o Mem0 acertou, e contra o
histórico completo ganhou 3 e perdeu 4.

**Em perguntas nunca usadas durante o desenvolvimento** (outras 120 perguntas do LongMemEval-S, com a mesma mistura de
tipos, lidas do zero), o plugin fez **93.3%** (112/120):

| Tipo de pergunta | Acertos |
|---|---|
| Algo que você disse em uma conversa | 18/18 |
| Algo que o assistente disse | 20/20 |
| Fatos que mudaram | 22/22 |
| Fatos espalhados por várias conversas | 24/27 |
| Datas e tempo | 20/23 |
| Preferências | 8/10 |

### LoCoMo

O [LoCoMo](https://github.com/snap-research/locomo) pergunta sobre conversas longas entre duas pessoas ao longo de
muitos meses. Em 361 perguntas nunca usadas durante o desenvolvimento, o plugin fez **95.3%** (344/361).

### Sobre o custo

O custo é o custo aproximado de API por pergunta a preço de tabela, incluindo a leitura de todo o histórico. No
LongMemEval cada pergunta vem com seu próprio histórico, então o plugin lê cerca de 50 conversas para cada uma. Em um
cofre de verdade, as notas são lidas uma vez e depois só as novas ou alteradas, então a maioria das perguntas paga
apenas pela resposta. Com o histórico completo no prompt, paga-se o histórico inteiro a cada pergunta, e esse custo
cresce junto com o cofre.

Os resultados do Mem0 e do histórico completo vêm de execuções internas desses sistemas feitas pela AmpUp nas mesmas
120 perguntas e com os mesmos modelos, usando o próprio ambiente de benchmark do Mem0; eles ainda não foram
publicados. Os scripts que usamos estão em [`evals/`](../evals); os conjuntos de dados são baixados à parte.

## Antes de instalar: o que este plugin faz fora do Obsidian

O Obsidian pede que os plugins informem isso logo de início.

- **Ele roda um programa no seu computador.** Ele inicia o servidor do AmpUp Memory (`ampup-memory`) e o encerra
  quando o Obsidian é fechado. Com "My signed-in Claude", ele também roda a ferramenta de linha de comando `claude`.
- **Ele abre portas locais.** O servidor de memória escuta em `127.0.0.1:8094`. Com "My signed-in Claude", uma pequena
  ponte local também escuta em `127.0.0.1:8097`. As duas aceitam conexões apenas desta máquina.
- **Ele envia suas notas para o modelo que você escolher.** O texto das notas que ele lê (o cofre inteiro ou só as
  pastas que você incluir) vai para o seu provedor de modelos para a extração de fatos, e os fatos relevantes vão
  junto com cada pergunta. Nada é enviado para a AmpUp. A telemetria e as verificações de atualização do próprio
  servidor ficam desativadas. No primeiro uso, o servidor baixa o ONNX Runtime da sua release no GitHub (verificado
  pelo sha256 e guardado em `~/.ampup-memory`) para poder ordenar os resultados da busca localmente.
- **Ele precisa de uma conta em um provedor de modelos.** A chave de API fica guardada no arquivo de configurações
  deste plugin dentro do seu cofre (`.obsidian/plugins/ampup-memory/data.json`), ou é lida de um arquivo `.env` que
  você indicar.
- **Ele grava arquivos fora das suas notas.** A memória fica em `.ampup-memory/` dentro do seu cofre, uma pasta oculta
  que o Obsidian não mostra, a menos que você escolha outra pasta. Chats e respostas salvas são gravados como notas;
  eles ficam fora da memória para que respostas antigas não sejam lidas de volta como fatos.
- **Só para desktop**, no macOS e no Linux.

## Configurações que vale conhecer

- **Only these folders / Excluded folders** (só estas pastas / pastas excluídas): o que é enviado para a memória.
- **Rebuild memory** (reconstruir a memória): apaga a memória e lê o cofre inteiro de novo (isso gasta chamadas ao
  modelo).
- **Start the server automatically** (iniciar o servidor automaticamente): desative para usar um servidor do AmpUp
  Memory que você mesmo roda. Nesse modo o plugin só faz perguntas; ele não envia notas.

## Solução de problemas

- **"Server not installed"** (servidor não instalado): rode o comando de instalação acima e depois "Set up the memory
  server" (configurar o servidor de memória) na paleta de comandos, e clique em *I've installed it, start*.
- **O servidor não iniciou**: veja o `server.log` na pasta da memória (`.ampup-memory/` no seu cofre).
- **As respostas dizem que ainda não há fatos**: a extração roda em segundo plano depois que as notas são carregadas;
  cofres grandes demoram um pouco na primeira vez.

## Desenvolvimento

O plugin é um único `main.js` sem bundle, então não há etapa de build. O `scripts/harness/run.js` o executa fora do
Obsidian sobre uma pasta de cofre:

```sh
node scripts/harness/run.js path/to/vault "What did I decide about the kitchen renovation?"
```

Se você rodar isso em loop com "My signed-in Claude" e também usar o plugin do AmpUp Memory para o Claude Code,
defina `AMPUP_MEMORY_HOOKS=off` para que as chamadas de teste não abram sessões de memória. As chamadas do próprio
plugin já definem isso.

Releases: aumente `version` em `manifest.json` e `versions.json` e depois envie uma tag com a mesma versão (`0.1.1`).
O workflow de release anexa `main.js`, `manifest.json` e `styles.css`.

## Licença

Apache 2.0, assim como o [AmpUp Memory](https://github.com/A79-ai/ampup-memory).
