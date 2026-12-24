# AmpUp Memory for Obsidian

[English](../README.md) · **简体中文** · [日本語](README.ja.md) · [한국어](README.ko.md) ·
[Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md) ·
[Deutsch](README.de.md) · [हिन्दी](README.hi.md)

向你的第二大脑提任何问题，得到的回答都会链接回它所依据的笔记。

AmpUp Memory 会读取你选定的笔记，把其中的内容记成带日期的事实，所以它知道什么事发生在什么时候，也知道一件事现在以哪个说法为准。下面是一个虚构的演示库里的例子：一条每日笔记写着，租约在 8 月 4 日签订，租金 1,450 EUR。另一条写着，房东在 10 月 1 日发来邮件，说从 1 月起租金改为 1,520 EUR。第三条写着，双方在 10 月 10 日商定，租金维持 1,450 EUR 到 2028 年 8 月。问它“明年我的房租是多少？”，插件回答 1,450 EUR，附上这三条笔记的链接，并说明涨租不会生效。

**[从 Obsidian 插件目录获取](https://community.obsidian.md/plugins/ampup-memory)**

![Obsidian 中的 Memory chat：一个关于房租的问题，根据三条每日笔记作答，并附上每条笔记的链接](images/chat.png)

这个插件会在你自己的电脑上运行 **[AmpUp Memory](https://github.com/A79-ai/ampup-memory)**，一个开源的记忆服务器。AmpUp Memory 会把你的笔记整理成带日期的事实。你提问时，插件会检索这些事实，再由模型写出回答，并注明用到的每一条笔记。

> ⭐ 如果觉得有用，请[在 GitHub 上给 AmpUp Memory 点个星](https://github.com/A79-ai/ampup-memory)。负责记忆的正是这个引擎。

库里存的任何东西，都可以拿来提问：

- **发生了什么，在什么时候**：每日笔记、日记、日志。
- **定下了什么，还有什么悬而未决**：工作、项目、会议，以及和你共事的人。
- **你对某个主题了解多少**：研究资料、读书和课程笔记、文献笔记、Zettelkasten。
- **你当时在想什么**：想法、草稿、计划和目标，以及它们是怎么变化的。
- **你收藏了什么**：文章、网页剪藏、帖子、书签、保存下来的 AI 对话。
- **生活中的点点滴滴**：健康、财务、家居、旅行、家人和朋友。

它还能把这些内容串起来回答：“自从开始这个项目，我学到了什么？”“这个月我计划做什么，实际又做成了什么？”或者干脆问：“我的笔记里关于这件事是怎么说的？”

## 能做什么

- **Ask memory**（询问记忆）：快速提一个问题，根据你的笔记作答，并附上所用笔记的 `[[links]]`。
- **Plan from memory (deep)**（基于记忆做规划，深度模式）：计划、对比和总结。问题会被拆成多次检索，让回答能综合许多条笔记。
- **Memory chat**（记忆聊天）：带历史记录、可以追问的聊天视图，可放在标签页或侧边栏中。每次聊天也会保存为一条笔记。
- **Search in**（搜索范围）：把问题限定在一个文件夹内，例如某个项目或某门课程。
- **👍 / 👎**：给回答打分。AmpUp Memory 会从你的评分中学习，之后遇到类似问题时给模型一些简短的建议。

### 它会留意什么

- **顺口提到的事。** “今天入手了一张升降桌，该怎么调？”会被记作一次购买，而不只是一个问题。
- **随时间的变化。** 当某个值发生变化（新工作、新地址、新目标）时，以最新的为准，旧的也会保留，方便你问“有什么变化”。
- **日期。** “上周末”“两周前”这类说法会被换算成具体日期，所以你可以问三月发生了什么，或者某件事是多久以前的。
- **这是谁的事实。** 你做了什么、别人在会上说了什么、助手只是建议了什么，会被分开记录。
- **适合你的建议。** 建议会基于笔记里显示你已经拥有、正在做或正在学的东西，而不是叫你去买已经有的东西。

frontmatter 中带有 `source`、`url`、`creator` 或 `author` 的笔记会被视为从别人那里保存下来的内容：其中的事实关于它们涉及的地点和话题，而不是关于你。

## 需要准备什么

- **macOS 或 Linux 上的 Obsidian。** 插件不支持 Windows 和移动端。
- **一个模型。** 已登录的 Claude Code（`claude` 命令行工具），或者 Claude 或兼容 OpenAI 的提供方的 API 密钥。

你选择让它记住的笔记，其文本会发送给这个模型提供方。[安装之前](#before-you-install)一节列出了插件在 Obsidian 之外做的所有事情。

## 安装

### 1. 安装 AmpUp Memory 服务器（只需一次）

macOS 或 Linux：

```sh
curl -fsSL https://raw.githubusercontent.com/A79-ai/ampup-memory/v0.2.43/install.sh | AMPUP_MEMORY_VERSION=v0.2.43 AMPUP_MEMORY_INSTALL_DIR="$HOME/.ampup-memory-obsidian" sh
```

它会把 AmpUp Memory v0.2.43（本插件测试所用的版本）安装到 `~/.ampup-memory-obsidian`，这个文件夹只供本插件使用。你已有的 AmpUp Memory 不会受影响。v0.2.49 及之后的新版本暂时还不能与本插件配合使用。安装程序关于 PATH 和后续步骤的提示可以忽略。如果插件找不到服务器，会为你打开这些步骤。

### 2. 安装插件

打开 [Obsidian 插件目录中的 AmpUp Memory](https://community.obsidian.md/plugins/ampup-memory)，点击 **Add to Obsidian**，或在 Settings → Community plugins → Browse 中搜索。如果不行，请用下面两种方式之一安装：

- **使用 [BRAT](https://github.com/TfTHacker/obsidian42-brat)**：添加一个 beta 插件，粘贴 `https://github.com/fullatron/ampup-memory-obsidian`。
- **手动安装**：从[最新发布版本](https://github.com/fullatron/ampup-memory-obsidian/releases/latest)下载 `main.js`、`manifest.json` 和 `styles.css`，放到 `<your vault>/.obsidian/plugins/ampup-memory/` 中。

然后在 Settings → Community plugins（设置 → 第三方插件）中确认 AmpUp Memory 已启用。

### 3. 选择模型

插件默认使用 **My signed-in Claude (no key)**，也就是 Claude Code。如果 `claude` 命令行工具已经安装并登录，就不需要改任何设置。想改用 API 密钥，请打开 设置 → AmpUp Memory → Model，选择一个提供方：

| 提供方 | 需要准备 |
|---|---|
| My signed-in Claude (no key)（我已登录的 Claude，无需密钥） | 已登录的 `claude` 命令行工具 |
| Claude API key（Claude API 密钥） | 一个 Anthropic API 密钥 |
| OpenAI-compatible API key（兼容 OpenAI） | OpenAI、OpenRouter、Gemini 或任何兼容 API 的密钥和 base URL |

一个模型读取你的笔记并整理成事实，另一个模型写回答。使用 Claude 时，插件默认由 Claude Haiku 读笔记、Claude Opus 回答，我们测试时用的也是这个组合。使用兼容 OpenAI 的提供方时，除非你单独设置了提取模型，否则两件事都由同一个模型完成。用大模型读取大型库，费用会高出许多倍。

### 4. 选择要记住的内容

点击大脑图标。首次打开时，插件会检查所需的程序是否都已安装，并询问要记住哪些文件夹。在你按下 **Start** 之前，不会读取任何笔记，也不会向模型发送任何内容。

之后：

- **同步是自动的。** 打开 Obsidian 时会检查笔记；编辑内容会在你停止输入约 15 秒后同步。设置中的 **Sync now**（立即同步）会一次检查所有笔记。
- **聊天顶部的一行会显示进度**：先是 `Reading your notes: 20 of 61`，然后是 `Ready`。读取期间也可以提问，但在完成之前，回答可能会有遗漏。如果读取卡住，这里会说明原因。
- **Search in**（搜索范围）把一个问题限定在某个文件夹内。要更改记住的内容，请打开 Settings → AmpUp Memory。

## 记得有多好

我们用两个公开的长期记忆基准来发现不足。插件答错时，我们会写一条适用于日常笔记的通用规则，绝不会针对某道测试题写规则。

**测试设置：** 每段聊天记录都按每次对话一条笔记的方式存入一个库，由插件读取这些笔记。Claude Haiku 5.5 提取事实，Claude Opus 5.5 回答，再由 Claude Opus 5.5 对照基准的参考答案给每个回答评分。测量时间为 2026 年 12 月。

### LongMemEval

[LongMemEval](https://github.com/xiaowu0162/LongMemEval)（LongMemEval-S）针对一个人的聊天记录提问，每份记录约 50 段对话（约 115,000 个 token）：单个事实、分散在多段对话中的事实、日期和时间、发生过变化的事情、偏好，以及聊天记录无法回答的问题。

在一组 120 道题的样本上（我们也用这组题来发现不足），插件使用当前规则、从零开始读取所有笔记，得分为 **96.7%** (116/120)。下面的其他结果是在规则最近一次改动之前测得的。

同一组 116/120 的结果，按题型划分：

| 题型 | 答对 |
|---|---|
| 你在某一段对话中说过的事 | 20/20 |
| 助手说过的事 | 20/20 |
| 发生过变化的事实 | 20/20 |
| 分散在多段对话中的事实 | 17/20 |
| 日期和时间 | 19/20 |
| 偏好 | 20/20 |

作为参考，Mem0 在[其研究页面](https://mem0.ai/research)上公布的 LongMemEval 成绩是 94.4。该页面没有说明使用了哪些模型或哪些题目，因此这个数字不能与我们的结果直接比较。

### LoCoMo

[LoCoMo](https://github.com/snap-research/locomo) 针对两个人之间持续数月的长对话提问。在 361 道题的样本上，插件得分为 **95.3%** (344/361)。

以上所有结果均在 0.1.0 版本上测得。0.2.0 读取笔记的规则相同，只增加了一条关于回答排版的指令，其影响尚未测量。

### 关于成本

成本是按标价估算的每题 API 费用，包括读取整段历史的费用，但不包括评分的费用。在 LongMemEval 中，每道题都配有自己的历史，所以插件每道题都要读约 50 段对话。在真实的库里，笔记只读一次，之后只读新增或修改过的笔记，因此大多数问题只需要支付回答的费用。而把完整历史放进提示词，每个问题都要为整段历史付费，这笔成本还会随着库的增大而增加。

我们记录了 121 道题的 token 用量：读取一份历史约 $0.43，只需一次；每次回答约 $0.17。LongMemEval 的每道题两者都需要，合计约 $0.60。

我们使用的脚本在 [`evals/`](../evals) 中；数据集需要另外下载。

<a id="before-you-install"></a>

## 安装之前：这个插件在 Obsidian 之外做了什么

Obsidian 要求插件事先说明以下内容。

- **它会在你的电脑上运行程序。** 它会启动 AmpUp Memory 服务器（`ampup-memory`），并在 Obsidian 关闭时将其停止。选择 “My signed-in Claude” 时，它还会运行 `claude` 命令行工具。
- **它会打开本地端口。** 记忆服务器监听 `127.0.0.1:8094`。选择 “My signed-in Claude” 时，还会有一个小型本地桥接程序监听 `127.0.0.1:8097`。两者都只接受来自本机的连接，而且桥接程序只响应由本插件启动的记忆服务器。
- **它会把你的笔记发送给你选择的模型。** 它读取的笔记文本（整个库，或仅你包含的文件夹）会发送给你的模型提供方用于提取事实，每次提问时也会附上相关的事实。不会向 AmpUp 发送任何内容。服务器自带的遥测和更新检查都已关闭。首次使用时，服务器会从它的 GitHub 发布页下载 ONNX Runtime（会校验 sha256，并保存在 `~/.ampup-memory` 中），以便在本地对检索结果排序。
- **它需要一个模型提供方的账号。** API 密钥保存在库中本插件的设置文件里（`.obsidian/plugins/ampup-memory/data.json`），或从你指定的 `.env` 文件中读取。
- **它会在笔记之外写入文件。** 记忆保存在库中的 `.ampup-memory/`，这是一个 Obsidian 不会显示的隐藏文件夹，除非你另选文件夹。聊天和保存的回答会写成笔记，这些笔记不会被当作事实重新读入。不过，记忆会在你的电脑上保留你的提问、回答和评分记录，用来从中学习建议。
- **你删除的内容，它也会忘掉。** 当你编辑或删除一条笔记时，从旧文本中读取的事实会从记忆中清除。重命名或移动笔记则会保留这些事实。
- **仅限桌面端**，支持 macOS 和 Linux。

## 值得了解的设置

- **What to remember / Leave out**（要记住的内容 / 要排除的内容）：决定哪些内容会进入记忆。
- **Rebuild memory**（重建记忆）：删除记忆并重新读取整个库（这会产生模型调用费用）。更新插件后，如果想让旧笔记也按新规则读取，就执行一次；否则只有新增和编辑过的笔记会使用新规则。
- **Start the server automatically**（自动启动服务器）：关闭后可使用你自己运行的 AmpUp Memory 服务器。在这种模式下，插件只负责提问，不会发送笔记。

## 故障排查

- **“Server not installed”（服务器未安装）**：运行上面的安装命令，然后在命令面板中运行 “Set up the memory server”（设置记忆服务器），并点击 *I've installed it, start*（已安装，启动）。
- **服务器没有启动**：查看记忆文件夹（库中的 `.ampup-memory/`）里的 `server.log`。
- **“No facts yet”（还没有事实）**：笔记加载后，提取会在后台进行；大型库第一次需要一些时间。

## 开发

插件只有一个未打包的 `main.js`，所以不需要构建步骤。`scripts/harness/run.js` 可以在 Obsidian 之外针对某个库文件夹运行它：

```sh
node scripts/harness/run.js path/to/vault "What did I decide about the kitchen renovation?"
```

如果你在循环中用 “My signed-in Claude” 运行它，同时又在使用 Claude Code 的 AmpUp Memory 插件，请设置
`AMPUP_MEMORY_HOOKS=off`，这样测试调用就不会开启记忆会话。插件自身的调用已经设置了它。

`node scripts/test.js` 会检查涉及文件、进程和端口的部分；它不需要服务器或模型。

发布：在 `manifest.json` 和 `versions.json` 中提升 `version`，然后推送一个相同版本号的 tag（`0.2.1`）。发布工作流会附上 `main.js`、`manifest.json` 和 `styles.css`。

## 许可证

Apache 2.0，与 [AmpUp Memory](https://github.com/A79-ai/ampup-memory) 相同。
