<p align="center"><img src="docs/assets/logo.svg" alt="" width="64" height="64"></p>
<h1 align="center">Paper Reading Skill</h1>
<p align="center"><strong>读过，还能讲清楚。</strong> 用 Brief Reading 把握论文主线，用 Deep Reading 完整重建技术细节。两种模式都交付离线 HTML，串起问题、机制、公式、原图与实验证据，并保留可核查的来源。</p>
<p align="center"><a href="https://xiaofengshi.github.io/paper-reading-skill/zh.html">项目主页 ↗</a> · <a href="https://xiaofengshi.github.io/paper-reading-skill/lora-deep-read.html">Brief 导读样例 ↗</a> · <a href="https://xiaofengshi.github.io/paper-reading-skill/rollback-deep-read.html">Deep 深读样例 ↗</a> · <a href="#开始使用">开始使用</a> · <a href="README.md">English</a></p>

![MiMo-V2.6 导读预览，串起训练主线、RL 机制和实验证据。](docs/assets/atlas-preview.svg)

## 从一篇论文开始

**已经使用 Codex？** 在你的项目目录运行（需要 Node.js 20+）：

```bash
npx --yes skills add xiaofengShi/paper-reading-skill --skill paper-reading --agent codex --copy --yes
(cd .agents/skills/paper-reading && npm ci && npm run doctor)
```

打开新的 Agent 会话，复制这段话：

```text
用 $paper-reading 的 Brief Reading 模式帮我读懂 https://arxiv.org/abs/2106.09685v2，用中文。
我了解基础神经网络，但没用过 LoRA。解释它为什么省可训练参数，
做一个小算例，并分清论文实测结果与解读。先获取完整论文并核对版本，
把离线 HTML 和 Markdown 保存到 paper-readings/lora/。
```

Agent 完成阅读后，预期得到 `paper-readings/lora/reading.html` 及 Markdown 审计源。Agent 负责阅读和撰写解释，渲染器把 Markdown 生成 HTML。Skill 本身免费，不需要额外 API Key，使用你原有 Agent 的模型权限与计费。[其他 Agent、安装方式与故障排查](#开始使用)。

### 选择 Brief 或 Deep Reading

| 模式 | 交付内容 | 怎么提出请求 | 样例 |
|---|---|---|---|
| **Brief Reading 导读**（默认） | 聚焦问题、主路径、关键机制与公式、决定性证据及限制 | “读这篇论文”或“用 Brief Reading” | [LoRA · 中文](https://xiaofengshi.github.io/paper-reading-skill/lora-deep-read.html) |
| **Deep Reading 深读** | 逐步重建正文与重要附录的技术内容，展开关键推导与算例，逐组解读主实验和消融 | “用 Deep Reading”或“深入阅读这篇论文” | [Rollback · 中文](https://xiaofengshi.github.io/paper-reading-skill/rollback-deep-read.html) · [DPO · English](https://xiaofengshi.github.io/paper-reading-skill/dpo-deep-read.html) |

两种模式都交付离线 HTML 和 Markdown 审计源，并在页面显示模式。Deep 的篇幅随论文复杂度增长，必须满足核心内容覆盖与可重建的解释要求；字数本身不能证明深度。详见[模式对照](references/reading-modes.md)与[Deep Reading 协议](references/deep-reading.md)。

要生成 Rollback 样例所展示的深度，可复制：

```text
用 $paper-reading 的 Deep Reading 模式阅读 https://arxiv.org/abs/2610.36068v1，用中文。
重建搜索、相对价值标签、策略损失和世界模型更新，展开公式与具体算例，
逐组解读主实验、消融与重要附录。
把离线 HTML 和 Markdown 保存到 paper-readings/rollback/。
```

## 阅读完整样例

目录同时提供 **Brief Reading 导读**与 **Deep Reading 深读**，每篇标明模式和语言。Brief 可从 [LoRA](docs/lora-deep-read.html) 或 [ResNet](docs/resnet-deep-read.html) 开始。Deep 可参考中文样例 [Rollback](docs/rollback-deep-read.html)（16 章重建回退搜索、真机实验与附录 A–G）或英文样例 [DPO](docs/dpo-deep-read.html)（11 章重建闭式重参数化、等价类证明、梯度机制、全套实验与附录 A–D）。阅读文档将图和证据放在相关解释旁，按需加入理解题。

两种深度都默认面向具备相关领域基础、尚未读过这篇论文的科研工作者。按读者背景补必要的知识桥梁；面向初学者时再展开基础教学。算例、图示与 `paper-lab` 交互实验按解释需要选择，不强制固定顺序。交付前同时检查必要解释缺口与冗余背景；教程须通读全文并走一遍推荐路线。详见[读者校准规则](references/learner-experience.md)。

默认交付可独立阅读的文档：概念、算例、实验设置与结论在正文讲完整，不要求读者另开论文补齐解释。出处集中在末尾，正文编号只作页内跳转；制作过程保留在审计文件。需要分享时，核验真实网页链接，并在有可运行练习时提供所需文件。详见[独立阅读与分享约定](references/standalone-delivery.md)与[2026-11-03 规则复审](docs/skill-rules-review-20261103.html)。

<!-- readings-index:start -->
- **Attention Is All You Need** · English · Brief Reading · `Architecture` — 沿编码器与解码器追踪 token，算清注意力公式，再读翻译实验、消融和句法分析。 依据 [arXiv:1706.03762v7](https://arxiv.org/abs/1706.03762v7)。[打开阅读文档 →](https://xiaofengshi.github.io/paper-reading-skill/attention-is-all-you-need-deep-read.html)
- **MiMo-V2.6** · 中文 · Brief Reading · `Post-training` `RL` — 从训练主线读到 RL 目标、GRS/GAR、运行系统、MOPD2 与实验。[打开阅读文档 →](https://xiaofengshi.github.io/paper-reading-skill/mimo-v2.6-deep-read.html)
- **LoRA** · 中文 · Brief Reading · `Post-training` — 改变输入，跟算低秩修正，再核对合并权重的输出。从初始化梯度读到二维子空间例子，完整实验与协议按需展开。附四道自测，包含换预算的迁移题。 依据 [arXiv:2106.09685v2](https://arxiv.org/abs/2106.09685v2)。[打开阅读文档 →](https://xiaofengshi.github.io/paper-reading-skill/lora-deep-read.html)
- **Direct Preference Optimization (DPO)** · English · Deep Reading · `Post-training` `RL` — 11 章英文深读 DPO：从吉布斯不等式推导 KL 约束最优策略与配分函数 Z(x) 在 Bradley-Terry / Plackett-Luce 中的抵消，手算梯度权重并指出附录 A.4 符号笔误，逐步重建定理 1 与命题 1 唯一性证明，并连同缺失基线与裁判提示词敏感边界拆解 IMDb、6B TL;DR、2.8B Anthropic-HH、OOD 迁移与 24 人验证实验。 依据 [arXiv:2305.18290v3](https://arxiv.org/abs/2305.18290v3)。[打开阅读文档 →](https://xiaofengshi.github.io/paper-reading-skill/dpo-deep-read.html)
- **世界模型不必复现环境：CoWISE 让任务结果挑选表达，7B/9B 智能体四基准平均 73.78 与 78.55** · 中文 · Deep Reading · DSH · `Agent` `World-Model` — CoWISE 追问：用来指导决策的世界模型，该不该被训练成复现真实下一观测。它的答案是让智能体的任务结果来挑选预测的内容与形式：冷启动教会五种文本形式与代码预测，联合 GRPO 训练里智能体提议动作、世界模型预测后果、智能体保留或修订（每步至多三次），被复核的预测拿 λ=0.25 缩放的轨迹优势并叠加四种惩罚；两角色共享一个骨干，智能体因此内化哪些信息重要。仅 7B/9B 骨干在四个基准平均 73.78/78.55，超全部可训练基线与多数前沿 API 模型（ScienceWorld 除外）。本页重构信用与惩罚算术、逐角色 token 平均的联合目标，复算主表 Avg、整数任务数、噪声跌幅、消融降幅与训练推理成本，保留 SW 落后与 WebShop-7B 代码不塌缩两处例外。 依据 [arXiv:2612.18226v1](https://arxiv.org/abs/2612.18226v1)。[打开阅读文档 →](https://xiaofengshi.github.io/paper-reading-skill/cowise-deep-read.html)
- **Claude｜AI 时代防守方的优势：六步立即防御清单与七个关键数字** · 中文 · Deep Reading · DSH · `Agent` `Claude` — Anthropic 安全负责人 Michael Moore 认为 AI 同时加速攻防，但防守方有结构优势、长期将被利好。这篇 Best practices 系列第一篇给出六步立即动作：减少互联网暴露、面向互联网关键缺陷 24 小时内修补、强制抗钓鱼认证并锁死帮助台恢复、削减应用与密钥常设访问、EDR 全覆盖并预先授权响应、收集不可篡改日志供智能体读取。本页复算报告数字：18 个 Firefox JS 补丁中 8 个被武器化（44.4%）、72.4% 对不足 1% 的能力倍数下限 72.4 倍（图注「近 100 倍」按约数处理）、Verizon 31% 对 20%（+11 个百分点、相对 1.55 倍）、25 项目 493 个攻击面问题（均值 19.7）、eSentire 120,000 次调查平均 6 分钟（月均万次、约千小时）。所有 exploit 数字限定去掉浏览器完整防御的 JS shell 条件；第三方统计与长期预测按证据等级标注。 来源：[原文](https://claude.com/resources/articles/giving-defenders-the-advantage-in-the-ai-transition)。[打开阅读文档 →](https://xiaofengshi.github.io/paper-reading-skill/claude-defenders-advantage-deep-read.html)

目前已发布 **76** 篇阅读文档——[浏览完整画廊 →](https://xiaofengshi.github.io/paper-reading-skill/readings-zh.html)
<!-- readings-index:end -->

重构记录涵盖的 LoRA、ResNet 等本轮 11 篇样例已于 2026-10-27 按更新后的 Skill 重构。[重构与验证记录](docs/examples-rebuild-20261027.html)列出来源版本、教学算例、修正的主张和验证边界。

## 独立教程

[智能驾驶：数据交付之后，模型怎样真正学会](https://xiaofengshi.github.io/paper-reading-skill/driving-data-learning.html)面向数据工程初学者，用九张原创图解、三个交互实验与可下载代码讲清采样、有效监督、参数更新及效果验收。正文可独立阅读，出处集中在末尾。[下载实验包](https://xiaofengshi.github.io/paper-reading-skill/downloads/driving-data-learning-labs.zip) · [教程源码](guides/driving-data-learning/) · [内容与分享复审](docs/driving-data-learning-review-20261103.html)。

## 你会得到什么

1. **全局认知图** 研究问题、场景、主要想法、贡献及证据进入的位置。
2. **方法或论证路径** 输入、阶段、分支、反馈和输出，并解释重要箭头的含义。
3. **机制放大** 必要的定义、公式、假设，以及有帮助时的具体算例。
4. **实验图谱** 每个问题对应的设置、对照、指标、观察结果与可支持的解读。
5. **综合理解** 把方法与证据重新连起来，并把限制放在相应结论旁边。
6. **理解自测** 针对这篇论文的机制、小算例或证据边界提出问题，想核对时再展开答案。它们是学习辅助，不代表测得的理解分数。

图负责引导阅读；正文、公式、表格和原论文图承载细节。原文位置默认不显示，但需要核对时可以展开。最终交付是一份离线可读的 HTML，另附作为审计源的 Markdown。

## 论文阅读方法

这套流程把已有的论文阅读和知识组织方法，与针对单篇论文的编辑设计结合起来。三个检查分别回答不同问题：

1. **能否先重建论文，再向读者解释** [Keshav 的三遍阅读法](https://systems.cs.columbia.edu/ds2-class/papers/keshav-paper.pdf)从全局认识，逐步走到内容理解和细节重建。本 skill 先画暂定全局图，再追踪方法与结果，最后推演决定性的公式、假设、证明或实验。Brief 在核对原文后选择关键内容展开；Deep 对所有实质性部分及相关附录完成技术重建。
2. **图里的关系是否有明确含义** [Novak 与 Cañas 的概念图方法](https://cmap.ihmc.us/docs/theory-of-concept-maps)从焦点问题出发，用带说明的连线和跨区关联组织概念。本项目的每张图都回答一个与论文有关的问题，例如“机制如何影响结果”；箭头须说明是数据流、过程顺序还是证据关系，正文解释这些连接。
3. **解读能否回到论文核查** [SciDoc2Diagrammer-MAF](https://aclanthology.org/2024.findings-emnlp.780/)指出生成的科学图示可能遗漏信息或偏离原文。本项目据此要求核对关键图、公式、数字和箭头，并把每项实验的设置、对照、指标与结果放在一起。本项目并未实现该论文的图示生成算法。

这三项原则形成五层解释顺序：全局图、主路径、机制、实验图谱和综合理解，并在有帮助时补充[理解自测](references/learning-checks.md)。衡量深读是否有用，要看读者能否说清核心机制、指出重要结论由哪些证据支撑，而不必为补全关键解释反复查 PDF。这是本项目的方法设计；现有样例尚未经独立读者研究验证。

[公开的阅读质量检查](evals/reading-quality.md)为两种模式提供共同的来源、科学事实、证据与交付门槛。Brief 的各适用深度维度至少达到 2（解释清楚）；Deep 必须全部达到 3（能够重建和应用），并保留来源到解释的覆盖记录。[各样例的读者题目与答案](evals/reader-tasks.md)可供未参与编写的人测试理解效果。渲染器测试通过或作者自查，都不等于完成了独立读者研究。

## 开始使用

上方的[首次使用步骤](#从一篇论文开始)通过 [skills CLI](https://github.com/vercel-labs/skills) 安装项目内的 Codex 副本。内置渲染器需要 Node.js 20 或更新版本；Agent 还需要能获取并阅读完整论文的工具。

### 个人安装与其他 Agent

选择一个尚未占用的个人 skill 目录：

| Agent | 个人目录 | 显式调用 |
|---|---|---|
| Codex | `~/.agents/skills/paper-reading` | `$paper-reading` |
| Kimi Code | `~/.agents/skills/paper-reading` | `/skill:paper-reading` |
| Claude Code | `~/.claude/skills/paper-reading` | `/paper-reading` |

Codex 或 Kimi Code 使用以下命令；Claude Code 将第一行改为 `paper_reading_dir="$HOME/.claude/skills/paper-reading"`。

```bash
paper_reading_dir="$HOME/.agents/skills/paper-reading"
mkdir -p "$(dirname "$paper_reading_dir")"
git clone --depth 1 https://github.com/xiaofengShi/paper-reading-skill.git "$paper_reading_dir"
(cd "$paper_reading_dir" && npm ci && npm run doctor)
```

`doctor` 在临时目录渲染一份明确标为合成材料的小样例，检查语种、导航、内嵌数学字体、SVG 和图表。它不下载或阅读论文，通过检查也不代表科学内容已经核实。

打开新的 Agent 会话，附上 PDF 或可访问的论文链接，然后说：**“用中文 Brief Reading 模式读这篇论文。”** 需要完整技术重建时说：**“用中文 Deep Reading 模式深入阅读这篇论文，逐步讲解机制、关键推导、主要实验与消融，并覆盖重要附录。”** 也可以指定其他语种。没有任何语种线索时使用英文；中文请求会生成中文输出。内置渲染器提供中英文导航。

如果安装目录是 Git clone，先检查本地修改，再运行 `git -C "$paper_reading_dir" pull --ff-only`，随后在该目录重新运行 `npm ci` 和 `npm run doctor`。CLI 安装的副本和轻量包可能没有 Git 历史，替换前先保留本地修改。

### 创建阅读目录

可选的初始化命令只负责准备工作目录。按首屏步骤安装后，在项目目录运行：

```bash
node .agents/skills/paper-reading/scripts/init-reading.cjs \
  --out paper-readings/my-paper --title "我的论文" \
  --paper "https://arxiv.org/abs/2106.09685v2" --lang zh-CN --mode brief
```

它创建 `reading.md`、`brief.md` 和 `assets/` 目录。使用 `--mode deep` 准备深读任务；两种模式中的 `brief.md` 都是给 Agent 的任务说明。Markdown 会明确标为**未完成草稿**；命令不获取论文、不撰写解读，也不生成 HTML。Agent 需要完成草稿并核对来源后再渲染。已有目标目录会被拒绝，避免覆盖文件。英文草稿使用 `--lang en`；在安装目录运行 `npm run init:reading -- --help` 查看全部参数。

### 本地构建轻量包

可从 [v0.3.0 release](https://github.com/xiaofengShi/paper-reading-skill/releases/tag/v0.3.0) 直接下载带 `SHA256SUMS` 校验的 `paper-reading.tar.gz`，或从仓库最新 checkout 构建不含公开画廊和官网的轻量运行包：

```bash
npm ci
npm run pack:skill
```

输出为 `dist/paper-reading/`，内含 SHA-256 `manifest.json`；系统有 `tar` 命令时，还会生成 `dist/paper-reading.tar.gz`。将整个运行目录复制到上表中尚未占用的 skill 位置，再进入该副本运行 `npm ci` 和 `npm run doctor`。包中保留渲染器、预检脚本、辅助模块、参考文件、质量门槛与合成检查样例，不含 `docs/`、`examples/`、画廊题库、依赖和测试。已有打包输出会被拒绝；再次构建可用 `npm run pack:skill -- --out <新的输出父目录>`。

### 故障排查

| 现象 | 检查方法 |
|---|---|
| 缺少 `marked` 或 `katex` | 在安装后的 skill 目录运行 `npm ci`，确认 `package-lock.json` 存在。 |
| 缺少 helper 或 fixture 文件 | 安装完整 checkout 或生成的运行目录，仅复制 `SKILL.md` 不够。 |
| 旧安装报 `ERR_REQUIRE_ESM` | 更新 skill 并重新安装依赖；当前渲染器支持 Node.js 20.18 及更新版本。 |
| Agent 找不到 skill | 核对安装目录，打开新会话，并尝试上表的显式调用。 |
| 初始化提示目标目录已存在 | 选择新目录；初始化命令会保留已有文件。 |
| 只有摘要或无法读取 PDF | 补充全文，或将结果明确保留为未完成；摘要不能代替完整深读。 |

Agent 完成科学阅读与 Markdown 撰写，渲染器再把 Markdown 生成 HTML。普通读论文默认 Brief，明确要求深读时使用 Deep。快筛对应按请求缩短范围的 Brief；审稿和研究比较作为所选模式上的额外视角。

## 工作方式

[Skill 指令](SKILL.md)引导 agent 依次建立全局认知、重建全文、编写解释并核对来源。[论文类型协议](references/paper-types.md)为实证、系统、基准、数据集、理论和综述论文选择合适图形；[可视化阅读规则](references/visual-reading.md)要求图示与解释、证据对应。[阅读模式](references/reading-modes.md)定义 Brief 与 Deep；[Deep Reading 协议](references/deep-reading.md)进一步规定覆盖、技术重建、推导和逐组实验解读要求。审稿与研究比较是可选视角。

仓库附带的[渲染器](scripts/render-reading.cjs)把 Markdown 审计源与本地图形生成单文件 HTML，内嵌图片、图示、KaTeX 数学排版和字体。内置渲染器的输入文件须在首行写明 `<!-- paper-reading-lang: en -->` 或 `<!-- paper-reading-lang: zh-CN -->`，导航和图表标签也据此选择语种。可在第二行选择四种内置视觉主题之一：`<!-- paper-reading-theme: forest -->`、`cobalt`、`plum`、`saffron`；省略时使用 `forest`。在同一文件头声明 `<!-- paper-reading-mode: brief -->` 或 `<!-- paper-reading-mode: deep -->`，HTML 标题和首屏会显示对应模式；旧源文档省略模式时按 Brief 渲染。首屏还会给出按正文、公式和表格估算的阅读时长，可用 `<!-- paper-reading-minutes: N -->` 标记覆盖。手机上三列、四列的表格会自动收窄，多数能完整显示。作者按论文内容选择主题，渲染器不猜测主题。

英文和简体中文以外的阅读，按[本地化交付流程](SKILL.md#readings-in-other-languages)生成 Markdown 和离线 HTML。

Skill 会逐篇判断探索分支、状态变化或反馈环是否能增加理解；若不能，使用静态图。交互图可用 Archify 或自包含的 HTML/SVG 制作，关键解释仍须在无脚本时可读。构建不依赖 Archify 或其他本地 skill。[渲染器输入格式](references/renderer-format.md)给出 Markdown 契约，[从 PDF 抽取插图](references/figure-extraction.md)说明原图处理方法，[理解自测](references/learning-checks.md)说明如何用原生答案展开区辅助理解。

每篇已发布阅读文档的 Markdown 审计源与图形输入都在 `examples/` 下，索引见 [readings.json](readings.json)；它们是构建材料，不要求读者分别打开。

本地重建所有已发布样例：

```bash
npm ci
npm run doctor
npm run build:examples
npm run check:examples
npm test
```

## 验证与适用范围

不同检查支持的结论不同：

| 检查 | 能说明什么 | 边界 |
|---|---|---|
| 自动化结构与渲染检查 | 输入契约、语言和主题声明、公式、所声明资源的内嵌、图表行为，以及生成文件是否同步。 | 渲染通过不能证明科学内容正确或读者已经理解；doctor 使用合成材料。 |
| AI 辅助来源核查 | 将公式、原图、数字与主张追溯到明确的论文版本，并记录冲突和覆盖缺口。 | 必须交代实际检查范围和不确定处；它不等于实验复现或独立真人评审。 |
| 独立读者评估 | [读者题目](evals/reader-tasks.md)为后续评估提供问题和答案依据。 | 当前尚未报告独立读者研究；展开答案或 AI 作答不能证明真人学习效果。 |

样例覆盖经典架构、参数高效适配、技术报告、领域微调、工程基准、文档知识内化、智能体架构，以及[可信 RSI](docs/trustworthy-rsi-survey-deep-read.html)等综述。LoRA 的小矩阵和参数预算部分标为教学算例，与论文实测分开。项目尚未证明这一呈现方式比其他阅读方法更能提高理解。

[Archify](https://github.com/tt-a1i/archify)是可选的交互结构图呈现工具。科学内容仍须对照论文核查。

欢迎在 [GitHub Issues](https://github.com/xiaofengShi/paper-reading-skill/issues)提交问题、缺陷或其他论文类型的样例。项目使用 [MIT 许可证](LICENSE)。

## 维护说明

本文是[中文主页](https://xiaofengshi.github.io/paper-reading-skill/zh.html)的内容源；[README.md](README.md)是默认[英文主页](https://xiaofengshi.github.io/paper-reading-skill/)的内容源。修改任一语言后运行 `npm ci` 和 `npm run build:docs`，将生成的 HTML、CSS 与源文件一同提交。主页生成器见 [scripts/build-docs.cjs](scripts/build-docs.cjs)；首页使用在构建时渲染的 BoardUI 组件，布局源为 [styles/site.css](styles/site.css)。构建与运行时边界见[维护说明](CONTRIBUTING.md#3-register-the-reading)。

## 作者与相关研究

由[史晓峰（Xiaofeng Shi）](https://xiaofengshi.com/)（北京智源人工智能研究院，BAAI）维护。  
更多论文、开源代码、数据集与科研智能体工具：[科研主页](https://xiaofengshi.com/research/) · [GitHub](https://github.com/xiaofengShi) · [Hugging Face](https://huggingface.co/XiaofengAlg) · [Google Scholar](https://scholar.google.com/citations?user=DJLXJtAAAAAJ&hl=en)
