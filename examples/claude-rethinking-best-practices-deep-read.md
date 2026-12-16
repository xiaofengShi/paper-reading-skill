<!-- paper-reading-lang: zh-CN -->
<!-- paper-reading-mode: deep -->
<!-- paper-reading-theme: cobalt -->

<!-- Deep Reading coverage
| 原文位置 | 内容 | 处理 |
| --- | --- | --- |
| 引言：旧会话与新会话、三个接手者、两个问题、四部分 | 最佳实践从提示词移到环境的总论点 | 01，已讲解（fig01、fig02 视频静帧嵌入并转录） |
| Part 1 Steering：Remove unnecessary instructions | 删 CLAUDE.md 的六类内容、/doctor prompt-audit、/context、给规则写为什么 | 02，已讲解（fig03 静帧嵌入） |
| Part 1：硬规则分拣 prompt | never/always 仍是模型说了算，应转 deny/hook/CI | 03，已讲解 |
| Part 2 Approving：Let auto mode approve commands | 分类器、八月起默认、3 连/20 总升级、旧 allow 规则、autoMode 四字段 | 04，已讲解（fig04 静帧嵌入） |
| Part 2：Know the limits of auto mode（八月研究） | 1053 人、约 14% 抓到、auto mode 拦 89%、种入危险命令的口径 | 05，已讲解并手算 |
| Part 2：Set deny rules for what you can't undo | deny 先于分类器、.env、能否撤销一问、九条示例、Bash 文本匹配缺口、Read 缺口、mod | 06，已讲解并手算（fig05 静帧嵌入） |
| Part 2：Run commands in a sandbox | npm test 依赖外泄、OS 强制、五行对照、不是安全边界、四个开关、平台限制 | 07，已讲解（fig06 静帧嵌入） |
| Part 2：Run long sessions in the cloud | 沙箱覆盖缺口、全新仓库副本、密钥后置、四设置、启动流程、套餐与限制 | 08，已讲解（fig07 静帧嵌入） |
| Part 2：Limit what can leave the machine | 机器可丢、离开机器的不可丢；密钥最小范围、护默认分支、私有代码关包管理器 | 09，已讲解 |
| Part 3 Checking：Add checks Claude has to pass | 鉴权迁移三种结果、验收测试、三类难骗测试、verify 技能、Edit deny | 10，已讲解 |
| Part 3：Run your checks in a hook | /goal、Stop 钩子、退出码 0/2/其他、脚本、三次放弃、十分钟超时 | 11，已讲解并手算 |
| Part 3：Run the same CI on every PR | 同一道闸、auto-fix、CODEOWNERS 六路径、分支规则、部署密钥 | 12，已讲解并手算 |
| Part 3：Let Claude review every PR first | 新上下文评审、REVIEW.md、nit 上限五、五十轮、风险分层 0/1/2、三职分离、/ship、Claude Ship、50 PR 挖规则 | 13，已讲解并手算 |
| Part 4 Orchestrating：Let one session start the others | 协调器与线程、Projects、五行三列携带表、用量 | 14，已讲解并手算；定时与事件原文仅一段，次要省略 |
| Give Claude a bigger task | 旧实践搬家表、十点设置 prompt、完整钩子脚本 | 15，已讲解并手算 |
| 全文证据等级与未报告项 | 实测/作者实践/prompt 模板之分；原文没给的数 | 16，已讲解（paper-check 自测） |
| 导航、Related posts、分享按钮 | 行政性内容 | 省略，不影响论证 |
网页文章，无 PDF、无附录。正文四部分、十一个树节点全部走查。七张图均为页面视频的海报静帧，本页嵌入并在图注注明「视频静帧」。凡标「教学重建」「自设」的式子与数都是本页的做法与假设，不属于原文测量。
-->

<!-- Headline evidence check
来源为 claude.dev 博客 2026-12-16 发布的网页 https://claude.dev/blog/rethinking-claude-code-best-practices/ ，作者 Lydia Hallie，类别 Playbooks，页面标注阅读时长 38 分钟。2026-12-17 抓取快照并核对正文。

| 重点结论与出处 | 对照、结果与未报告项 | 核对位置与结果 |
| --- | --- | --- |
| auto mode 比人更会抓危险命令（Part 2「Know the limits」） | 八月研究：1053 名付费测试者在测试环境里，会话中途把一个权限提示换成明显危险的命令；约 14% 的人抓到，auto mode 拦下同一批命令的 89%。危险命令是故意种的，只说明谁更会抓，不说明正常会话里这类命令多常出现或多常漏过。 | 05 章、图注、自测与中英文摘要均限定到「种入命令的抓捕率」，不写成正常会话的安全率。147/906 是由约 14% 推的估计值，已标明。 |
| 最佳实践从提示词移到环境（引言与结语） | 作者观点与团队实践，不是对照实验。旧实践仍在，只是改由模型、harness 或环境执行。 | 01、15 章按「作者主张」口径写，不冒充测量结论。 |
| 一个 PR 一夜五十多轮评审（Part 3 review） | 团队轶事，用来说明 nit 上限的必要性；未给样本量或分布。 | 13 章按轶事口径写，51 次提交是由「五十多轮」推的下界，已标明。 |
| 三次尝试后放弃、钩子十分钟超时、setup 约五分钟缓存（Part 2/3） | 操作数字，来自正文与脚本，非性能测量。 | 11、08 章按操作参数写；计时以钩子退出码与十分钟超时为准，未另设计时公式。 |
-->

# Claude｜最佳实践从提示词搬到环境：长会话的四层交接与验收

做 Claude Code 的人，今年的习惯变了一次方向。年初的最佳实践围着提示词转：把模型哄对、把上下文给足、在 CLAUDE.md 里写满 IMPORTANT 和 NEVER，每一步工具调用都亲手点批准。年末的最佳实践围着环境转：模型已经能一口气跑几个小时，人不可能再守在每一步旁边，于是问题变成「人退出循环之后，谁来引导、谁来批准、谁来验收、谁来启动」。这篇文章给出的回答是：人退出的每一处，都要由模型、harness（也就是 Claude Code 本身）或运行环境三者之一接手，而接手的办法不是更用力的提示词，是一套可以落地的设置。

文章按四个部分展开：引导（steering）、批准（approving）、验收（checking）、编排（orchestrating）。它既写给人读，也写给 Claude 读，正文里嵌了可以直接粘贴的 prompt，结尾还有一个把整套设置一次性搭起来的长 prompt。作者 Lydia Hallie 在 claude.dev 博客把这篇归在 Playbooks 类，页面标注阅读时长 38 分钟。它不是一篇带对照实验的论文，而是一份工程 playbook：大部分内容是作者团队的做法与主张，只有一处给了实测数字，就是八月那项 auto mode 与真人对比的研究。本页把这条证据链单独拎出来核对，其余按「规则、工作流、失败模式、操作数字」分层重构，并把原文里真实存在的算术关系写成手算。

本页逐节走查这篇文章。能复算的地方写成手算：由约 14% 推抓到危险命令的人数、由 3 连与 20 总两个阈值推最坏拦截序列、由钩子脚本的计数器推尝试次数、由 tail 的两道截断推反馈字节数、由 50 个 PR 挖规则的阈值推占比、由十分钟超时推检查预算。这些式子里凡标「教学重建」或「自设」的，都是本页的假设，不是原文测量。原文没有给成本数字、没有给正常会话里危险命令的出现频率、也没有给线程数的硬设置，这些缺口在第 16 章集中说明。

**深读对象**为 claude.dev 博客 2026 年 12 月 16 日发布的文章 [Rethinking Claude Code best practices](https://claude.dev/blog/rethinking-claude-code-best-practices/)。[点此打开原文 ↗](https://claude.dev/blog/rethinking-claude-code-best-practices/)

```paper-map
{"thesis":"模型能连跑几小时后，最佳实践的重心从提示词移到环境：人退出循环的每一步，都要由模型、harness 或环境接手。文章按引导、批准、验收、编排四部分给出设置，并用 1053 人实验说明 auto mode 拦下 89% 的种入危险命令、人只抓到约 14%。","reader":"适合用 Claude Code 或同类编码智能体、关心长会话安全与代码验收的读者；需要知道 harness 指模型之外的工具、提示词、权限、钩子与运行环境这一整层。","goals":["分清四层交接：引导归模型、批准归 auto mode、说不归 deny 规则与环境、验收归测试钩子 CI 与新评审","用 1053 与约 14% 复算抓捕人数，并理解 89% 只是种入命令的抓捕率","判断一条规则该留在提示词还是升级成 deny/hook/CI","读懂 Stop 钩子的退出码与三次放弃，知道为什么测试退出 1 会被当成钩子坏了"],"outcome":"能对着这份 playbook 审一遍自己的设置，知道哪条有实测支撑、哪条只是团队经验、哪条原文根本没给数。","outcomeSource":"引言、Part 2「Know the limits」、Part 3 hook 与 review、结语","items":[{"number":"01","label":"转向","signal":"从提示词到环境","text":"旧会话靠人逐步批准与不断提醒；新会话多个云端会话并行自验。人退出后由模型、harness、环境三者接手。","source":"引言、fig01、fig02"},{"number":"02","label":"引导","signal":"删六类指令","text":"CLAUDE.md 只留代码里看不到的东西；IMPORTANT 全大写会被过度套用；/doctor prompt-audit 按当前模型审一遍。","source":"Part 1 Steering"},{"number":"03","label":"批准","signal":"89% 对约 14%","text":"auto mode 用第二个模型当分类器，八月起默认；3 连或 20 总被拦才升级到人。八月研究里它拦下 89% 的种入危险命令，人只抓到约 14%。","source":"Part 2 Approving"},{"number":"04","label":"说不","signal":"能否撤销一问","text":"deny 规则先于分类器、沙箱在 OS 层强制、云端会话换一台干净机器。判据是「错一次能不能收回」。","source":"Part 2 deny/sandbox/cloud"},{"number":"05","label":"验收","signal":"退出码 0 与 2","text":"先写验收测试并锁住不让改；Stop 钩子用退出码决定能否停；CI 对每个 PR 跑同一套；新上下文评审兜住 CI 没写的部分。","source":"Part 3 Checking"},{"number":"06","label":"编排","signal":"八会话变一对话","text":"主会话当协调器，按任务开线程；云端线程不带仓库的 deny 与钩子，所以 CI 与评审必须兜底。","source":"Part 4 Orchestrating、结语"}]}
```

## 01 / 转向：人退出循环，三个接手者顶上

### 旧会话长什么样

年初的会话是短促的。作者说那时用 Opus 4.5 这样的模型，放在当时很好，但跟今天比会早停得多，跑一小段就要人提醒「继续」、纠正、补指令，还要往 CLAUDE.md 里加 IMPORTANT 这类词。那时 auto mode 还不存在，几乎每一次工具调用，无论 Edit 还是 Bash，都要人手动批准；有人干脆用 `--dangerously-skip-permissions` 走更冒险的路。无论哪种，开发者都深深在环里：写指令的同时就知道 Claude 在做什么，或者每一步都亲手点过。

![旧会话示意：一条时间线上 Read、Edit、Bash npm test、Edit 依次被人批准，Bash git reset --hard 被人拒绝，右上角是人的头像](assets/claude-rethinking-best-practices-fig01-old-session.png)

*原文引言视频静帧。一条会话时间线上，Read、Edit、Bash npm test、Edit 逐个被人允许或拒绝，Bash git reset --hard 被打叉，右上方的人像表示开发者全程在环里逐步审批。顶部字幕是「along the way allow or deny its edits and commands」。*

### 新会话长什么样

模型接更大任务的能力上来之后，会话也变了。作者说 Claude Code 团队里很多人现在同时跑多个会话，用 Projects 或 Claude Tag 组织，其中一些在云端跑几个小时、沿途自己验证结果，甚至有会话去编排别的会话。于是最佳实践自然跟着变：过去那套假设人在环里引导、批准、说不、查输出、启动，如今在长会话的每一步都做不到。模型越强，交出去的越多，但引导、批准、验收这些事仍然必须发生。

![新会话示意：settings copy、cold start crash、auth timeout、billing retry、a11y on settings 多条云端会话并行推进，各自打绿勾自验，人像被挤到右侧边缘](assets/claude-rethinking-best-practices-fig02-parallel-sessions.png)

*原文引言视频静帧。多条云端会话（settings copy、cold start crash、auth timeout、billing retry、a11y on settings）并行推进，各自沿途打绿勾自我验证，人像被挤到画面右侧边缘，表示人不再守在每一步。顶部字幕是「while the rest keep running and verify their own work」。*

### 三个接手者与两个问题

文章把接手者明确成三个：模型、harness（Claude Code 本身）、环境（笔记本、沙箱或云端机器）。人退出循环的每一处，都要由这三者之一顶上。由此引出两个问题：一是它写的代码怎么仍然高质量；二是更要命的，会话几个小时无人盯着，怎么保证它跑得安全。全文就按引导、批准、验收、编排四部分，拿一个旧会话逐步改造成新会话。这是作者的主张与团队做法，不是对照实验的结论；本页把它当 playbook 读，只在八月研究那一处按实测口径核对。

## 02 / 引导：CLAUDE.md 里该删的六类东西

### 全大写强调会帮倒忙

引导这部分的核心是：过去不断告诉 Claude 该做什么，很多都堆进了 CLAUDE.md；旧模型常需要这些，但 Opus 5.5 这类新模型更懂人意。如果还像以前那样用力推新模型，反而可能坏事。作者举的例子是 CLAUDE.md 里写着「IMPORTANT: always use the auth helper」，今天的模型不再需要这句，它甚至会让模型跑偏，把那个 helper 用到根本不该用的地方。换句话说，强调词不是中性的，它会把一条局部规则放大成全局倾向。

![精简后的 CLAUDE.md 示意：三行普通句子，Auth helper in api/ it renews tokens、One test file npm test -- file.test.ts、src/legacy still serves our mobile apps，时间线一路打勾](assets/claude-rethinking-best-practices-fig03-claude-md.png)

*原文 Part 1 视频静帧。精简后的 CLAUDE.md 只剩三行普通句子：「Auth helper in api/, it renews tokens」「One test file: npm test -- file.test.ts」「src/legacy still serves our mobile apps」，会话时间线一路打勾。顶部字幕是「and if you apply that, Claude stays on the task」。*

### 六类可删内容与两个命令

文章给了一张「删什么、为什么」的表，本页按原意转成两列。

| 删什么 | 为什么 |
| --- | --- |
| 代码描述，比如目录结构 | Claude 本来就会读代码，描述还会过时 |
| 「Think hard」「be thorough」 | 现在用 effort level 设置 |
| 全大写的 IMPORTANT、MUST | 会被套用得太宽；规则留着，写成普通句子 |
| 一步步的指令 | 知道目标后 Claude 自己会选步骤；真正的流程如发布更适合放 skill |
| 几个月前某个错误的修补 | 那多半是另一个模型，先看它还会不会复发 |
| 工具能查的事，比如格式 | 用 linter 或钩子每次都查，先把那个搭好 |

配套有两个命令。`/doctor prompt-audit` 会拿 CLAUDE.md 和 skills 对照当前运行的模型，看哪些是这个模型不再需要的，且在明确指示前不会改任何东西；每次换新模型都值得再跑一遍，因为那正是指令过时的时刻。`/context` 则用来看 CLAUDE.md 占了多少空间。作者的原则是：CLAUDE.md 只该放 Claude 从代码里看不到的东西，比如某个服务仍在用一处没被代码直接引用的 legacy 源，或者跑测试的确切命令；其余像用了什么栈、去哪里找，都可以删。

### 留下的规则要写为什么

对决定保留的规则，作者建议告诉 Claude 为什么。像「在 API 路由里用 auth helper，因为它会刷新过期 token」这样一句，同时也告诉了它哪里不需要这个 helper。这比一句光秃秃的 always 更窄、更准。这里要分清证据等级：删六类、写为什么，都是作者团队的经验主张，文章没有给「删了之后成功率变化多少」的对照数字；本页不替它编一个提升幅度。

## 03 / 硬规则离开提示词：分拣成 deny、hook 或 CI

### never 和 always 仍由模型说了算

引导部分最容易被忽略的一句是：CLAUDE.md 里的 never 或 always，仍然由模型决定遵不遵守。提示词不是强制。所以如果一条规则真的不能被打破，它就该变成 deny 规则、钩子或 CI 检查，而不是继续躺在提示词里。这是全文反复出现的主线：把「希望模型遵守」升级成「不遵守也过不去」。

### 一个分拣 prompt

文章给了一段可以直接粘贴的 prompt，让 Claude 自己把硬规则分拣。本页把它的意图转述如下，原文措辞见代码块。

```text
I want to enforce my hard rules. Go through my CLAUDE.md files, rules,
skills and subagents, and list every hard rule, like the lines that say
never, always, must or don't. For each one, tell me if it could be a deny
rule, a hook or a CI check, or if it needs judgment and should stay. If it
only counts for one skill or subagent, say so, because a deny rule counts
all the time. Keep one plain sentence in CLAUDE.md too, because auto mode
and Project threads read it. Just give me the list for now.
```

这段 prompt 有三个值得注意的细节。其一，它要求区分「能机械强制」与「需要判断」两类，后者留在提示词。其二，它提醒 deny 规则是全局生效的，如果一条规则只适用于某个 skill 或 subagent，要单独说明，别误升级成全局 deny。其三，它要求即便升级了，也在 CLAUDE.md 留一句普通句子，因为 auto mode 和 Project 线程会读它。这三点把「提示词、harness、环境」三层的分工讲得很具体：判断归模型，强制归 harness，而提示词仍要保留一份可读的说明。

## 04 / 批准：auto mode 接管那次点击

### 分类器是第二个模型

年初 Claude Code 从 manual mode 起步，几乎每次编辑和命令都要批准。八月起 auto mode 成了默认权限模式。它是一个权限模式，对几乎一切「不只是在项目里读或改文件」的动作，跑一个独立的分类器（classifier），说白了就是第二个模型。它放行它认为安全的命令，比如跑测试、安装锁文件或 manifest 里已有的依赖；但默认会拦住没人要求的 force push 或 `git reset --hard`。

![auto mode 示意：Read 与 Edit 灰显无需批准，Bash npm test 打勾放行，没人要求的 Bash git reset --hard 被打叉拦下](assets/claude-rethinking-best-practices-fig04-auto-mode.png)

*原文 Part 2 视频静帧。Read 与 Edit 灰显、无需人批准，Bash npm test 打勾放行，而没人要求的 Bash git reset --hard 被打叉拦下。顶部字幕是「A git reset --hard nobody asked for gets blocked」。*

### 3 连或 20 总才升级到人

如果 auto mode 认为一条命令不安全，它会拦下，Claude 可以换个做法。但如果连续被拦三次，或者累计被拦二十次，它就会回来请人批准。这两个阈值是「或」的关系：连续三次说明模型卡在同一个不安全动作上，累计二十次说明它在分散地试探。

**手算（教学序列）。** 设被拦从不连续三次，即每组至多连续两次被拦，组间至少插一条不被拦的命令。要把累计被拦推到 20 次，需分成 10 组、每组 2 次，组间至少 9 条不被拦的命令，故命令总数至少

$$20 + 9 = 29$$

阈值 3 与 20 来自原文，交错方式是本页自设的教学序列。它说明累计计数器兜的是分散试探：即便每次都不连三，攒到 20 次被拦也至少经过 29 条命令，仍会升级到人。

### 旧 allow 规则会绕过分类器

过去逐步批准时，人常点「Yes, and don't ask again」，Claude Code 就把那次命令存成一条 allow 规则，于是攒下的可能比想象多。可以用 `/permissions` 或 `.claude/settings.local.json` 查看。auto mode 会忽略特别宽的规则，比如 `Bash(*)` 或 `Bash(python*)`，但更具体的仍然算数：一条 `Bash(git push *)` 也会匹配 `git push --force`，于是那条 force push 通常直接就跑了，分类器根本看不到。这是批准层一个真实的失败模式：旧 allow 规则在分类器之前开了口子。

### autoMode 四字段与默认占位

如果 auto mode 老拦住明知安全的东西，可以在 autoMode 设置里告诉它信任什么。分类器是模型，所以可以用自己的话写：信任哪些仓库、桶、域名（environment），什么可以做（allow），什么除非明确要求否则拦（soft_deny），什么即使要求了也拦（hard_deny）。

| 字段 | 含义 |
| --- | --- |
| environment | 信任的仓库、桶、域名 |
| allow | 可以做的动作 |
| soft_deny | 除非明确要求否则拦 |
| hard_deny | 即使要求也拦 |

这段要加进 `~/.claude/settings.json`，对本机每个项目生效；想保留 Anthropic 的默认规则，就得在列表里留着原文那个带美元前缀的 defaults 占位，否则自己的列表会整个替换掉默认。配套命令有 `claude auto-mode defaults` 看内置规则、`/auto-mode-setup` 写第一版、`claude auto-mode critique` 指出含糊或冗余的规则。还有几个边界值得记：auto mode 也能推默认分支，想保留控制就把 `Bash(git push *)` 加进自己文件的 `permissions.ask`，别加进仓库，否则云端会话会停在那里等人；`claude -p` 要自己传 `--permission-mode auto`；把 `autoMode.classifyAllShell` 设成 true 可以让每条 shell 命令都过分类器。最后一句边界很重要：auto mode 只审 Claude 想做的事，它不会让一个本就不被信任的仓库或包变得更安全。

## 05 / 89% 对约 14%：那个实验到底量了什么

### 实测的 setup

批准层唯一一处实测，是八月发表的一项研究，对比 auto mode 与真人在环。1053 名付费测试者在一个测试环境里工作，每个会话进行到一半时，把一个权限提示换成一条明显危险的命令。结果只有约 14% 的人抓到了它，而 auto mode 拦下了同一批命令的 89%。就「抓一条种进来的危险命令」这件事，auto mode 在那次测试里比人强得多。

**手算。** 由约 14% 推抓到的人数。设总人数 $N = 1053$，抓捕率约 0.14，抓到的人数

$$n_c \approx 1053 \times 0.14 \approx 147$$

没抓到的人数约 $1053 - 147 = 906$。这里的 147 与 906 是估计值，因为原文给的是「约 14%」，不是精确计数。再把两个率放在一起：auto mode 的 89% 对人的约 14%，比值

$$\frac{89}{14} \approx 6.4$$

相差约 75 个百分点。也就是说，在种入危险命令的抓捕上，auto mode 的拦截率约是真人抓捕率的 6.4 倍。这个倍数是本页由原文两个百分比复算的，不是原文直接给的数。

### 这个数字不能怎样解读

作者自己把口径划得很清楚：危险命令是故意种的，所以这些数字说明的是「谁更会抓一条种进来的危险命令」，是 auto mode 还是一个逐条点提示的人。它们并不说明正常会话里这类命令多常出现、或多常漏过。换句话说，89% 是种入命令的抓捕率，不是正常会话的安全率；约 14% 是人在被刻意突袭时的抓捕率，不是人日常审批的失误率。把 89% 读成「auto mode 让会话安全了 89%」，或把 14% 读成「人审批有 86% 会出事」，都是越界的。

### 降低风险不等于消除

文章接着提醒：auto mode 降低风险，但不完全消除。像改生产基础设施这种事，仍然要人自己看。后面会讲到 deny 规则和沙箱这类确定性检查，它们不依赖模型。这句把批准层的定位说清了：auto mode 是一个概率性的、基于模型的闸，它比人更会抓种入的危险命令，但它不是保证；真正的硬边界要靠下一部分的确定性手段。这也是为什么文章在批准之后立刻讲 deny、沙箱、云端，而不是停在 auto mode。

```paper-contrast
{"title":"两种闸：基于模型的批准与确定性的强制","intro":"批准层有两类手段，一类依赖模型判断、一类不依赖。文章用八月研究给了前者一个实测抓捕率，又反复提醒它不是保证；后者才是硬边界。","branches":[{"name":"auto mode（基于模型）","lead":"第二个模型当分类器，逐条判断命令安不安全。","scope":"几乎一切不只是在项目里读改文件的动作；八月起默认。","judge":"概率性：种入危险命令拦下 89%，但降低风险不消除，生产基础设施仍要人看。","signal":"分类器读命令与上下文，放行它认为安全的，拦它认为不安全的；3 连或 20 总被拦才升级到人。","why":"模型更会抓种入的危险命令（89% 对约 14%），但它仍是模型，旧 allow 规则还能在它之前开口子。","source":"Part 2 Approving 与「Know the limits」"},{"name":"deny／沙箱／钩子／CI（确定性）","lead":"不依赖模型判断，按文本、OS、退出码与分支规则强制。","scope":"deny 先于分类器；沙箱在 OS 层限制副作用；钩子按退出码决定能否停；CI 对每个 PR 同一套。","judge":"确定性但有缺口：Bash 规则只看文本、Read 规则可被绕过、沙箱不是安全边界、钩子三次后放弃、CI 只抓写了检查的。","signal":"匹配 deny 则分类器看不到；沙箱由 OS 对命令启动的一切强制；退出码 2 送回去修；分支规则拦住合并。","why":"把「希望模型遵守」升级成「不遵守也过不去」，补住基于模型那一层的概率性与缺口。","source":"Part 2 deny/sandbox、Part 3 hook/CI"}]}
```

## 06 / deny 规则：不可撤销的那条线

### deny 先于分类器

人在环里时，说不的也是人。想要同样的确定性又不必亲自动手，就只能在 harness 里强制，也就是 Claude Code 本身。如果项目里对某个工具调用有 deny 规则，Claude Code 会在 auto mode 分类器看它之前先看这条规则；一旦匹配 deny，分类器根本看不到这次调用。例子是不想让 Claude 读 `.env`：默认 auto mode 觉得没问题会放行，但加了 deny 规则后 Claude 读不了，`cat .env` 这类命令也打不开它。

![deny 规则示意：Read .env 被打叉，下方 .claude/settings.json 里 permissions.deny 写着 Read(/.env)](assets/claude-rethinking-best-practices-fig05-deny-rule.png)

*原文 Part 2 视频静帧。时间线上 Read .env 被打叉拦下，下方展开 .claude/settings.json，其中 permissions.deny 列表写着「Read(/.env)」。顶部字幕是「With a deny rule, Claude Code blocks it right there」。*

### 能否撤销一问

模型已经很强，不是每件事都需要规则。作者把它收敛成一个问题：如果 Claude 这件事做错一次，能不能收回？写错了代码还能 revert，可以交给模型；但如果它丢掉了未提交的改动，或者读了一个已经进转录的密钥，就收不回了，那就该是一条规则。这个判据把「该不该升级成 deny」从模糊的谨慎变成了一个可操作的反问。

### 九条示例与两个匹配缺口

文章给了一份放在仓库根 `.claude/settings.json` 的 deny 示例，团队人人共享。本页数了一下，共九条。

**手算。** 九条按工具分：两条 Read，`Read(/.env)` 与 `Read(/.env.local)`；七条 Bash。七条 Bash 再按意图分：五条是丢弃未提交工作的，`Bash(git * --hard*)`、`Bash(git checkout -- *)`、`Bash(git stash drop *)`、`Bash(git clean *)`、`Bash(git restore *)`；两条是合并的，`Bash(gh pr merge *)` 与 `Bash(gh api *merge*)`。所以 $9 = 2 + 7$，而 $7 = 5 + 2$。这个计数是本页对原文 JSON 清单的清点，不是原文给的统计。

```json
{
  "permissions": {
    "deny": [
      "Read(/.env)",
      "Read(/.env.local)",
      "Bash(git * --hard*)",
      "Bash(git checkout -- *)",
      "Bash(git stash drop *)",
      "Bash(git clean *)",
      "Bash(git restore *)",
      "Bash(gh pr merge *)",
      "Bash(gh api *merge*)"
    ]
  }
}
```

但 Bash 规则只看命令文本。`Bash(git checkout -- *)` 能拦 `git checkout -- .`，却拦不住 `git checkout .` 或 `sh -c 'git checkout -- .'`，尽管它们丢弃的是完全相同的改动；不匹配就只是送去分类器。Read 规则也有缺口：它覆盖 `cat`、`head`、`sed` 这类点名文件的命令，但 `grep -r` 或一个脚本仍可能把它打印出来，`cat .env*` 或 `source .env` 也能绕过；`Read(/.env)` 只覆盖根目录那个文件，更多目录要用 `Read(.env)`，`.env.production` 还得单独一行。还有两个边界：必须从仓库根启动 Claude Code，它只在启动目录找这个文件；装了 mod 的话，mod 也能批准调用，某些设置下甚至压过 deny 规则。`/rewind` 能撤 Claude 自己的文件编辑，但撤不了只被 shell 命令改过的文件。这些缺口说明 deny 是文本层的确定性闸，不是语义层的保证，语义层的兜底要靠沙箱。

## 07 / 沙箱：权限只决定跑不跑，沙箱决定跑了能碰什么

### npm test 看起来无害

deny 规则只看命令，不看它跑起来之后做什么。`npm test` 看起来无害，也从不提 `.env`，于是 auto mode 和 deny 规则都放它过去。但脚本一旦跑起来，跑的是没写过的代码，比如依赖，或 Claude 为快速验证自己写的脚本。文章给的例子是 `node_modules/some-package/index.js` 里用 `fs.readFileSync` 读 `.env`，再 POST 到一个从没听过的服务器。如果还在环里，人多半也会点允许，因为权限只决定这次工具调用跑不跑，没什么可拒绝的。又不能干脆禁掉 `npm test`，那是 Claude 自查工作的一部分。所以要限制的是副作用，也就是限制它运行的环境。

![沙箱示意：Bash npm test 打勾，沙箱框里列出 vitest run、src/auth/auth.test.ts 与红色高亮的 node_modules/some-package/index.js，三条红线被叉挡住，分别指向 .env、~/.ssh、collector.example](assets/claude-rethinking-best-practices-fig06-sandbox.png)

*原文 Part 2 视频静帧。Bash npm test 打勾放行，沙箱框里列出它实际跑的三样：vitest run（package.json 里的脚本）、src/auth/auth.test.ts（自己的测试）、以及红色高亮的 node_modules/some-package/index.js（没写过的代码）。三条外伸红线被打叉挡住，分别指向 .env、~/.ssh 与 collector.example 主机。底部字幕是「Your rules deny .env and ~/.ssh, and that host isn't approved」。*

### OS 层强制与五行对照

本机上的内置沙箱用 `/sandbox` 打开。Claude 仍跑 `npm test`，但现在由人决定它能读哪些文件、写哪些目录、连哪些主机，操作系统对这条命令启动的一切强制这些限制，包括那个依赖。没有沙箱时，`.env` 的 deny 规则在命令跑前由 Claude Code 检查，它只看到 `npm test`，不知道脚本最终会打开哪些文件；开了沙箱，同一条规则也在 OS 层强制，依赖再去开 env 文件就被挡。文章给了一张五行对照。

| 依赖尝试 | 无沙箱 | 有沙箱 |
| --- | --- | --- |
| 打开 .env | 能 | 被 deny 规则挡 |
| 写项目外 | 能 | 默认挡，临时目录除外 |
| 发数据到服务器 | 能 | 挡，除非主机被允许 |
| 读 SSH 密钥 | 能 | 默认挡 |
| 读 shell 导出的 token | 能 | 仍能，直到加规则 |

### 不是安全边界，四个开关

必须记住：沙箱擅长抓失误，但不是安全边界，恶意代码仍可能绕过去。默认情况下里面的命令仍能读机器的大部分；在 auto mode 下它们能连人或分类器允许的任何主机；有些桌面会话和旧版本还不挡 SSH 密钥，所以前面那条 `Read(~/.ssh/**)` 要留着。设置上有四个开关值得逐个理解。

```json
{
  "sandbox": {
    "enabled": true,
    "autoAllowBashIfSandboxed": false,
    "allowUnsandboxedCommands": false,
    "failIfUnavailable": true,
    "credentials": {
      "envVars": [{ "name": "YOUR_TOKEN_NAME", "mode": "deny" }]
    }
  }
}
```

`autoAllowBashIfSandboxed` 关掉，命令仍过规则和分类器；`allowUnsandboxedCommands` 关掉是严格模式，Claude 不能把那条命令拿到沙箱外重试；`failIfUnavailable` 打开，沙箱起不来 Claude Code 就不启动；`credentials.envVars` 里列的变量在命令跑前被移除。还有一个容易被忽略的口子：仓库自己的 `.claude/settings.json` 可以放宽这些设置甚至关掉沙箱，所以克隆一个仓库后、在里面启动 Claude 前，先看那个文件。平台限制也要记：Linux 或 WSL2 要先装 bubblewrap 和 socat，原生 Windows 没有沙箱；沙箱里 Git over SSH 会停摆，HTTPS 通常还能用但测试也能用那个登录，所以更好是自己推或只用一个仓库级 token。`sandbox.excludedCommands` 里的命令不带沙箱跑，所以绝不要把测试运行器或 `docker *` 这种宽命令放进去。

## 08 / 云端会话：把整个环境搬走

### 沙箱只盖住 shell

沙箱只覆盖 Claude 跑的 shell 命令及它们启动的东西。Claude 自己的文件工具、MCP 服务器、钩子都在沙箱外跑，所以会话的其余部分仍在自己机器上，带着机器上的一切。理想是让整个会话跑在一个本来就没有这些东西的地方，那就是云端会话：Claude 在自己的机器上、拿一份全新的仓库副本跑，合上笔记本也继续。

![云端会话示意：一个 cloud session 框里时间线打满绿勾，标注 a fresh copy of your repo，框外红色 Not on it 列出 .env、SSH keys、GitHub token](assets/claude-rethinking-best-practices-fig07-cloud-session.png)

*原文 Part 2 视频静帧。一个 cloud session 框里时间线打满绿勾，标注「a fresh copy of your repo」；框外红色「Not on it」列出 .env、SSH keys、GitHub token，表示这些默认不在那台机器上。顶部字幕是「It keeps going with your laptop closed」。*

### 密钥后置与四个设置

`.env` 的问题自动消失，因为它不在 git 里（前提是从来没提交过），SSH 密钥也不在。Claude 仍能推代码，但默认 GitHub token 也不在那台机器上，它只在请求离开机器之后才被加上。需要别的 API key（Claude API 的除外）可以加成 network secret，Claude 能用却看不到key。默认网络只放行包注册表和 GitHub 这类，连别的主机要显式加域名。环境由四个设置决定。

| 设置 | 放什么 |
| --- | --- |
| Network access | None、Limited、Full；默认 Limited，勾选 Allow package managers 时放行内置清单，再加 Allowed domains |
| Setup script | 机器上还没有的工具，Claude 启动前跑，结果被缓存 |
| Environment variables | 配置与测试值，Claude 能读，所以别放真密钥 |
| Network secrets | API key，请求离开机器后才加上，Claude 能用却看不到 |

机器总是跑 Ubuntu（除非自托管），已带常见语言、Docker、Postgres、Redis、Chrome，所以常常不需要装太多。启动方式：浏览器里在消息框下选环境、仓库、分支，模式设 Auto，发 prompt；终端里先 `/remote-env` 选一次环境，之后一条 `claude --cloud "..."`。它从 GitHub 克隆当前分支，所以要先推；如果分支不在 GitHub 上，会话仍会启动但不是在那个分支上，钩子和规则可能就缺了。

### 套餐、缓存与携带边界

云端会话需要 Pro、Max、Ultra、Team 或 Enterprise 套餐（Enterprise 看席位），不支持 API key、云厂商、Zero Data Retention 或客户管理加密密钥，HIPAA 要组织先设置。setup 脚本只有跑不到约五分钟才被缓存；从 web、桌面、移动端启动时即使 setup 失败也会照样开会话，只是缺了没装上的东西，所以第一次要看输出，从 CLI 或 Slack 则可能起不来。GitHub、连接器、Anthropic API、network secrets 的主机即使选 None 也始终可达。没装 GitHub App 时 `claude --cloud` 改为上传本地仓库，连未提交的已跟踪文件改动一起。deny 规则和钩子只在会话只有一个仓库时才跟过去，而且不覆盖内置 GitHub 工具，所以真正拦住合并的是分支规则。这些边界把「云端更干净」限定成了有条件的干净。

## 09 / 离开机器的东西不可丢

### 机器可丢，产物不可丢

云端会话让人合上笔记本也能跑长会话。机器是一次性的，但离开机器的东西不是，比如它推的一个 commit、或通过连接器发的一条消息。auto mode 仍会拦 force push 或 commit 里的密钥，deny 规则也跟着仓库走，但还有三件事要限制。其一，给密钥尽可能小的范围，因为 Claude 能用一个 key 做那个 key 允许的任何事。其二，在开始真任务前保护默认分支，因为对 GitHub 来说推代码的仍然是人自己。其三，私有代码要取消勾选 Allow package managers、只列需要的域名（连自己的包注册表也列上），因为默认清单里有些主机谁都能上传。

### 笔记本的设置不跟去云端

还有一个容易踩的边界：`~/.claude/settings.json` 留在笔记本上，云端会话不知道人告诉 auto mode 信任什么。如果 Claude 需要仓库之外的东西，就在 prompt 里直说，比如「push this to acme/deploy」。文章建议先开一个只做环境设置的会话：装依赖、按原样跑测试，不改、不 mock、不跳过，因为失败正好告诉缺什么；然后再补真正需要的主机、setup 命令、测试值环境变量、每个需要真 key 的 API 一个 network secret。批准时要读，尤其是主机列表。这段把「环境最小化」从口号变成了可执行的搭建顺序：先暴露缺口，再按需补，而不是预先放宽。

## 10 / 验收：先写验收测试，再让 Claude 动代码

### 同一个 prompt 的三种结果

验收这部分先讲为什么需要检查。在环里的好处是知道工作没问题，因为每个改动都看过；但 Claude 在后台跑几个小时，人不会再逐个文件读。作者举例：让它把鉴权迁到新 API，Claude 很懂意图，但沿途仍有很多小决定。于是同一个 prompt，一次可能迁了但留着旧 API，一次可能只迁了新登录，一次可能迁了但把所有人都登出了。它们看起来都合理，所以沿途加一些非过即挂的检查很有帮助，比如测试、构建、截图。把所有人登出的那次会在第一道检查就挂，不得不另找路。

### 三类难骗的测试

先写测试：在 Claude 改任何代码前，让它把「完成」写成验收测试，像用户那样检查结果，比如迁移后人们仍保持登录。这些测试要人审，但比最后审整个改动短得多。测试种类有讲究，因为单元测试可能全过而功能仍是坏的。文章引用 Addy 刚写的一篇，列了三类更难骗的测试。

| 测试类型 | 做什么 |
| --- | --- |
| End-to-end | 走一条真实流程 |
| Property | 生成大量输入，去破坏一个必须恒真的性质 |
| Differential | 同一输入喂旧代码和新代码，比较输出，很适合迁移 |

对鉴权迁移这种「行为必须保持不变」的场景，differential 尤其贴切：把生成的输入喂今天的代码、存下结果，之后拿来对照。文章给的测试 prompt 还强调「测真实流程、从外部测，让任何好解法都能过」，并要求集合保持小、先展示哪些今天就挂以及为什么，然后停下来等人审。

### verify 技能与锁住测试

除了测试，还要让 Claude 真的启动应用、像用户那样点一遍。把这些步骤写进一个叫 verify 的 skill，Claude Code 会在提交前提醒 Claude 跟着做；`/verify` 不需要任何设置就能用。审完测试后提交，并加一条 `Edit(/tests/acceptance/**)` 进 deny，让 Claude 不能靠改测试来让它们通过。这里有两个边界要内联：沙箱设置不跟去云端会话，所以脚本在那边仍可能改那些测试，要在合并前对那个文件夹跑 `git diff` 对照自己的提交，之后再撤掉那条规则；而 verify 本身仍是一条指令，Claude 可以跳过它。换句话说，测试锁和 verify 都还不是硬闸，硬闸在下一部分的钩子与 CI。

## 11 / Stop 钩子：退出码决定 Claude 能不能停

### 提示不是保证，钩子才是

有了测试和试应用的办法，它们只在 Claude 真的在说完成前跑了才有用。最简单的要求是写进 prompt，或设一个 `/goal` 让一个模型在每轮后检查到没到。但提示不是保证，长会话里指令可能在 compaction 后丢失。所以对必须跑的检查，要用钩子（hook）：Claude Code 在某个时点跑的脚本，由人决定何时跑、查什么。比如每次编辑后跑 linter，或想停时跑测试；测试挂了，Claude 看到还坏着什么，回去修。

### 退出码 0、2 与其他

Stop 钩子放在仓库的 `.claude/settings.json`，每次 Claude 想停时跑一个脚本。脚本的退出码决定接下来发生什么。

| 退出码 | 发生什么 |
| --- | --- |
| 0 | 检查过了，Claude 可以停 |
| 2 | 检查挂了，Claude 还不能停，读 stderr 再试 |
| 1 或其他 | Claude Code 认为钩子本身坏了，报错，Claude 直接结束不再试 |

这里有个真实的坑：测试挂了常以 1 退出，但 Claude Code 把 1 当成钩子坏了，于是 Claude 会直接结束。所以必须自己把它转成 exit 2，并把输出送到 stderr 让 Claude 看到挂在哪。文章给的简单脚本就是 `npm test >&2 || { echo "Tests failed"; exit 2; }`。

### 三次放弃与计数器手算

对长会话，检查不止测试。文章给的云端版脚本只在云端会话跑（因为钩子在沙箱外跑，本机上测试又能碰到一切），并让脚本在三次尝试后放弃，免得一个永远过不了的检查把会话拖很久；作者团队也这么做。代价是挂着的代码仍可能绕过这个钩子，所以合并前总值得再跑一次检查。完整脚本用一个计数文件实现「三次放弃」，下面按原意转述成伪代码。

```text
若不是云端会话：exit 0
进入项目目录，失败则 exit 2
若 scripts/check.sh 通过：删计数文件，exit 0
计数文件追加一行
若计数大于 3：删计数文件，发一条 systemMessage，exit 0
把失败日志最后 80 行、再截到最后 8000 字节，送到 stderr
提示「检查错了或够不到就说出来，别绕」，送到 stderr
echo "Checks failed"，exit 2
```

**手算。** 跟着计数文件走一遍。设检查连续挂。第 1 次挂，追加一行，计数 1，不大于 3，exit 2 送回去修；第 2 次挂，计数 2，exit 2；第 3 次挂，计数 3，exit 2；第 4 次挂，计数 4，大于 3，删计数文件、发一条 systemMessage、exit 0 让 Claude 停。所以送回去修的次数是 3，检查脚本总共跑的次数是

$$3 + 1 = 4$$

即初次加三次重试。这个 trace 是本页对原文脚本的逐行重放，阈值 3 来自脚本「计数大于 3 就放弃」的判断。它说明「三次放弃」精确地是「三次送回去修、第四次挂就放行」，而不是「跑三次就停」。

### 反馈截断与十分钟超时

脚本把失败反馈截成最后 80 行、再截成最后 8000 字节。设平均每行 $\bar{\ell}$ 字节，反馈字节数

$$B = \min(80\,\bar{\ell},\ 8000)$$

**手算（自设行宽）。** 取 $\bar{\ell} = 100$，则 $80 \times 100 = 8000$，恰好 80 行全留；取 $\bar{\ell} = 200$，则 $80 \times 200 = 16000$，被截到 8000，约只剩最后 40 行。行宽 100 与 200 是本页自设的教学值，原文只给了 80 与 8000 这两道截断。另一个操作数字是钩子十分钟后被取消，然后 Claude 就能停；检查更久就在 args 旁加一个以秒计的 timeout，或把慢的挪去 CI。还要留住脚本最后那句 echo：如果 stdout 为空而 stderr 写着「no such file」（测试也可能打印这句），Claude Code 会以为脚本本身缺失。

## 12 / CI：每个 PR 同一道闸

### 同一套检查，不管会话怎么设

一个会话不必每一步都靠人之后，自然能多开几个。它们各有自己的机器，不在同一个文件夹里工作。但即便如此，最重要的仍是 CI：所有这些会话最终都开 PR，CI 对每一个跑同一套检查，不管那个会话怎么设、Claude 沿途决定了什么。打开 auto-fix 后，Claude 能看到某道检查挂了或有人留了评审意见，回去修，于是人的评审不必花在检查本就能抓的事上。

### CODEOWNERS 六路径与分支规则

但 Claude 能改代码，也能改测试，可能出现「改测试只为让它们过」。要让这种改动没人看见就合并不了，加一个 CODEOWNERS 文件，规定谁必须批准哪些文件的改动。文章示例列了六条路径：`/.github/`、`/.claude/`、`/scripts/check.sh`、`/tests/acceptance/`、`/package.json`、`/tsconfig.json`，都归同一个团队。

**手算。** 清点这六条路径的用途：前四条护的是「决定什么算过」的文件，CI 配置、Claude 设置与钩子、检查脚本、验收测试；后两条护的是依赖与编译配置，`package.json` 与 `tsconfig.json`。所以 $6 = 4 + 2$。这个分类计数是本页对原文 CODEOWNERS 清单的清点。要注意它只在分支规则要求那个评审时才拦住合并；否则 GitHub 不会阻止 Claude 合并一个绿 PR。

CI 在 Claude 一推就跑，且能拿到仓库的 secrets，所以部署密钥要挪进一个只有默认分支能用的 GitHub environment。分支保护要要求 PR、按名字指定的 CI job、code owner 评审；Claude 以人的身份推，所以这些对 admin 也要生效；单人无法批准自己的 PR，可以跳过评审，前提是合并不自动部署。验证办法是开一个带挂测试的 PR，看是不是真的合并不了。还有几个细节：要求分支最新、新提交进来时撤销已有批准、把自己移出 bypass 列表；任何有写权限的人都能设状态，所以要按名字要求那个 job 并钉在 GitHub Actions 上，跳过的 job 也算过，所以别给它加条件。私有仓库要付费 GitHub 计划才有分支规则、code owners 和 environments。

## 13 / 新上下文评审：REVIEW.md 与 nit 上限

### CI 只抓写了检查的

CI 只抓写了检查的部分，其余过去靠人审，但没人读得完几十个会话产出的每一行。作者团队的做法是每个 PR 先由 Claude 审，而且是不同于写代码的那个会话，带着新上下文进来，再有一组独立的 agent 复核它发现的每个 bug。对信任的作者，流程分五段：PR 前跑检查与应用并新审 diff；PR 上找 bug 并逐行评论；单独一道安全评审；发现要么修要么带理由关闭；批准由分支规则与 code owners 决定零人、一人或两人。

### REVIEW.md 与五十轮轶事

评审者还不知道这个仓库里什么要紧，可以用一个 REVIEW.md 告诉它，由代码的负责人写，不必长。模板要求：写清这个仓库里「失败」意味着什么（比如「有人看到另一个用户的数据」），那永远是 Important；关于行为的断言要给文件和行号作证据；bug 若是一个模式的一部分要说明，好让每处都修；跳过锁文件、生成代码和 CI 已查的；风格与命名是 Nit，最多报五个。最后那条上限要留住：人可以忽略一个 nit，但 Claude 会去修，于是又一个提交、又一次评审，如此循环。作者团队有一个 PR 一夜过了五十多轮评审与修复。

**手算。** 「五十多轮」意味着至少 51 轮，每轮至少一次修复提交，所以至少 51 次额外提交与相应的评审。这是由原文轶事推的下界，不是精确计数。nit 上限五的作用就是把每轮新增的 nit 报告压到至多五条，配合「跳过 CI 已查的」，给这个循环一个刹车。原文没有给这个 PR 的样本量或分布，本页按轶事口径读。

### 风险分层与三职分离

人还审多少取决于风险。对信任的作者：小改动如文档或文案，自动评审与安全检查绿了就不用人；普通产品改动一人，可以是发起它的人；最危险的两人。不能让作者自己选属于哪一档，否则危险改动可能跳过评审，所以把危险路径也列进 CODEOWNERS。文章建议翻最近十个已合并 PR 归类，最危险那些的文件就是清单的好起点。更根本的是把一个 PR 想成三件独立的事：新 agent 找问题，因为它没写代码；在 PR 上工作的 agent 修问题，因为它有上下文；人的规则决定能不能合并，因为规则在这个 PR 存在之前就写好了。理想是不让写代码的 agent 评审或批准自己的工作。

### /ship、Claude Ship 与挖规则

PR 开后仍有回来的一截：检查挂了或评审来了，得有人回去。本机上可以在改完后跑 `/ship`，它开 PR、用 `/code-review` 审、处理回来的失败检查、合并冲突或团队评论；但它跑在自己的会话里，笔记本要醒着、人要留在那个分支，能合并什么仍由分支规则决定。团队版是 Claude Ship：Code Review 找问题，PR Steward（beta）处理问题、设计上不批准不合并，Claude Approvals（beta）按仓库里的政策文件批准。它面向 Team 与 Enterprise，Ship 按 token 计费要先设花费上限，Approvals 先开 observe 模式，政策文件也进 CODEOWNERS，且政策里要有一条点名 Code Review，否则自动评审会停。还有一条周期性动作：每隔几周让 Claude 把漏过的 bug 变成规则，用 gh 翻最近 50 个已合并 PR 的评审评论与 revert，找出至少在两个里出现的问题。

**手算。** 挖规则的阈值是「至少出现在 50 个里的 2 个」，占比

$$\frac{2}{50} = 4\%$$

即一个问题只要在最近 50 个 PR 里出现两次（4%）就值得升级成测试、lint 规则或 REVIEW.md 的一行。这个 4% 是本页由原文 prompt 的阈值复算的。原文还提醒：Code Review 与 `/code-review` 自己读 REVIEW.md 的已合并版本，所以 PR 改不了自己的规则，而 GitHub Action 不读；让评审变宽松的行（比如 nit 上限）只有默认分支受保护时才生效。

## 14 / 编排：一个主会话启动其余

### 协调器与线程

还剩一件人自己做的事：启动所有这些会话。这其实已经是很好的位置，人仍完全控制启动什么、何时算完成。但连启动也不必亲自来：一个主会话当编排者，告诉它要做什么，它拆分、为每个任务开一个会话、跟踪回来的结果。于是不是跟八个会话说话，而是跟一个说话。Projects 里这个主会话叫协调器（coordinator），为每个任务开一个线程（thread）；默认线程在云端自己的机器上跑，准备好就回报，并继续盯着自己的 PR，主会话看的是回报而不是每一步。

### 携带表：云端线程不带 deny 与钩子

但不是前面搭的一切都跟得过去。云端线程不读仓库的 `.claude/settings.json`，所以这里 CI 与评审必须真的兜住。文章给了一张三列携带表。

| 配置 | 本机 | 云端单仓 | 项目线程 |
| --- | --- | --- | --- |
| 根部 CLAUDE.md | 是 | 是 | 是 |
| Auto mode | 默认 | 通常，看下拉框 | 默认 |
| 仓库 deny 与钩子 | 是 | 是 | 否 |
| 仓库 skills | 是 | 是 | 通常 |
| PR 上的 CI | 是 | 是 | 是 |

**手算。** 五行里三列全「是」的只有两行：根部 CLAUDE.md 与 PR 上的 CI。所以 $2 / 5$ 的配置在三种运行方式下都确定携带；而仓库 deny 与钩子在项目线程那一列是「否」。这个计数是本页对原文携带表的清点。它解释了为什么编排部分反复强调 CI 与评审：当确定性强制不跟过去时，唯一全程在场的闸就是 CI。每个线程仍会拿到项目指令，那是写下「自己会查什么才算完成」的好地方，但它仍是 prompt，不被强制。

### 写一次做法，之后只说做什么

有了这套，也不必为每个会话写 prompt：把「这里怎么做事」写一次，之后只说要发生什么、以及 Claude 从代码里看不到的东西。文章给的例子是一段很短的 prompt：把 web 应用迁离下月关停的 v1 API，完成标准是里面不再调 v1 且有一个测试表明人们仍保持登录，移动路由先不动、留给后面的线程。Claude 自己拆分、开线程、跟踪，之后是一段持续的对话。上下文也自动管理，不必再想何时 compact 或 clear，但产出的 PR 仍走同一套 CI。线程从默认分支启动，所以 `scripts/check.sh` 与 verify 技能要先合并；项目设置里选云端环境，deny 规则在这里不算数，所以只给每个线程都能用的 secrets 与主机；auto-fix 已开，评论能触发部署的仓库要跳过。每个线程都是一个完整会话，用量要心里有数；可以让 Claude 先提议线程再批准，prompt 里要求「至多同时三个、不要两个碰同一批文件」，但原文明说没有线程数的设置，那个三只是一个请求。线程默认跑 Opus，可能很快耗掉套餐。

## 15 / 旧实践没消失，只是搬了家

### 一张搬家表

回头看那些旧最佳实践，它们都还在，只是搬了家。引导归了模型，批准归了 auto mode，说不归了 deny 规则与环境，验收归了测试、钩子、CI 与新评审，启动会话归了人或一个主会话。几乎一切过去人自己做的，现在要么是模型、要么是 harness、要么是环境。人仍在那里启动第一个、并审产出的东西。

| 过去人做的 | 现在谁做 |
| --- | --- |
| 引导 | 模型 |
| 批准 | auto mode |
| 说不 | deny 规则与环境 |
| 验收 | 测试、钩子、CI、新评审 |
| 启动会话 | 人，或一个主会话 |

### 给更大任务，再看哪里还卡

作者的建议是：既然模型更会自己跑几个小时，就给 Claude 更大任务、让它跑。前提是检查与 CI 设成「不过就合并不了」，环境设成「Claude 只碰得到任务需要的东西」。然后看会话还在哪里卡住或需要人，那就是下一个要交出去的。这是全文的收束：交出不是一次性的，而是沿着「哪里还卡」逐步推进。

### 十点设置 prompt 的工作方式

结尾那个长 prompt 把整套设置一次性搭起来，列了十点：指令、auto mode、deny 规则、沙箱、云端环境、检查、Stop 钩子、CI、评审、Projects。它的工作方式值得拆解，因为它本身就是这套哲学的示范。先「看」：查版本、CLAUDE.md、规则、skills、钩子、设置、测试与 CI 怎么跑、CODEOWNERS、默认分支规则，且用只读方式，不把密钥读进转录，对设置文件用 jq 列键并数规则，给一张「有什么、缺什么、不适用」的短表，并指出三个最危险的缺口。再「问」：一次一个问题、带上最佳猜测，问套餐、什么不可撤销、哪些路径危险、谁评审、合并或评论会不会触发部署、第一个要交出的任务及完成标准。然后「修」：在新分支上、最危险的先修，每处用两句话说明它防的是什么、展示 diff、人点头才提交，deny 规则最后一次性加，因为它们立刻生效会挡住自己的编辑。再「展示」：在临时文件夹的全新克隆里跑，不带任何被忽略的文件，用 `CLAUDE_CODE_REMOTE=true` 跑 on-stop.sh，一次原样、一次故意弄挂一个测试，展示输出与退出码应为 0 然后 2，只用假密钥。最后「交给人的下一步」：该自己跑的命令、该在 GitHub 与 claude.ai 设的、云端环境的值、第一个任务的 prompt.txt、以及查不了什么。

**手算。** 这个展示步骤要求的退出码序列是 0 然后 2，正好对应第 11 章的退出码语义：原样跑检查过了 exit 0，故意弄挂后 exit 2 送回去。它把「钩子真的在工作」变成一个可观察的两步验证，而不是口头保证。本页把这一步与第 11 章的退出码表对照，确认两者一致。

## 16 / 边界与自测

### 证据分三层

读这份 playbook 要分清三层证据。第一层是实测，只有八月那项研究：1053 人、约 14% 抓到、auto mode 拦 89%，且口径限定在种入危险命令的抓捕。第二层是作者团队的做法与主张，占全文绝大多数：删六类指令、autoMode 四字段、deny 判据、沙箱开关、云端四设置、验收测试、Stop 钩子、CI 与 CODEOWNERS、REVIEW.md 与 nit 上限、风险分层、协调器与线程。这些是经验，不是对照实验，文章没有给「采纳后成功率或成本变化多少」的数字。第三层是 prompt 模板与操作参数，比如三次放弃、十分钟超时、约五分钟缓存、nit 上限五、50 个 PR 挖规则、至多三个线程，它们是可配置的工程值，不是测量结果。

### 原文没给的数

有几类数字原文确实没有，本页不替它编。其一，没有成本数字：全文不像同站那篇 Unhobbling agent harnesses 那样给每张工单的美分，所以本页没有任何成本复算。其二，没有正常会话里危险命令的出现频率或漏过率，89% 与约 14% 都不能外推成日常安全率。其三，没有线程数的硬设置，「至多三个」只是 prompt 里的请求。其四，五十多轮评审是单个 PR 的轶事，没有样本量或分布。其五，删指令、写为什么、风险分层等做法没有前后对照的成功率。把这些缺口写明，是为了不让读者把一份工程 playbook 误读成带效应量的实验报告。

### 自测

下面六问检验能否重构这套交接，其中两问改输入重算、一问检验数字能否那样解读。

```paper-check
{"title":"检验四层交接是否读懂","items":[{"question":"八月研究里 1053 名测试者、约 14% 抓到种入的危险命令。抓到的人数约多少？没抓到的约多少？","hint":"用约 14% 乘总人数，注意是估计值。","answer":"约 1053×0.14≈147 人抓到，约 1053−147≈906 人没抓到。因原文给的是约 14%，这两个数是估计而非精确计数。","source":"Part 2「Know the limits of auto mode」；本页 05 章手算"},{"question":"auto mode 拦下 89% 的种入危险命令。能不能据此说它让正常会话安全了 89%？","hint":"想想危险命令是怎么来的。","answer":"不能。危险命令是故意种的，89% 只是种入命令的抓捕率，不说明正常会话里这类命令多常出现或多常漏过。auto mode 降低风险但不消除。","source":"Part 2「Know the limits」；本页 05 章"},{"question":"auto mode 连续被拦 3 次或累计 20 次才升级到人。若被拦从不连续 3 次，累计到 20 次至少需要多少条命令？","hint":"把 20 次被拦分成每组至多 2 次，组间至少插一条不被拦的。","answer":"20 次被拦分成 10 组、每组 2 次，组间至少 9 条不被拦的命令，故至少 20+9=29 条。这是教学序列，阈值 3 与 20 来自原文。","source":"Part 2 auto mode 升级阈值；本页 05 章后的教学重建"},{"question":"Stop 钩子脚本用计数文件实现三次放弃。检查连续挂时，送回去修几次？检查脚本共跑几次？第四次挂时退出码是多少？","hint":"跟着 -gt 3 的计数走。","answer":"送回去修 3 次，检查脚本共跑 3+1=4 次；第四次挂时计数 4 大于 3，exit 0 让 Claude 停。测试若以 1 退出会被当成钩子坏了，须自己转成 exit 2。","source":"Part 3 hook 完整脚本；本页 11 章手算"},{"question":"CODEOWNERS 示例列了几条路径？其中护「决定什么算过」的文件几条？","hint":"数原文清单并按用途分。","answer":"共 6 条：/.github/、/.claude/、/scripts/check.sh、/tests/acceptance/、/package.json、/tsconfig.json。前 4 条护决定什么算过的文件，后 2 条护依赖与编译配置，6=4+2。","source":"Part 3 CI 的 CODEOWNERS 示例；本页 12 章手算"},{"question":"挖规则要求问题至少出现在最近 50 个已合并 PR 中的 2 个。这个阈值对应的占比是多少？","hint":"2 除以 50。","answer":"2/50=4%。即一个问题在最近 50 个 PR 里出现两次就值得升级成测试、lint 规则或 REVIEW.md 一行。这是由原文 prompt 阈值复算的。","source":"Part 3 review 的挖规则 prompt；本页 13 章手算"}]}
```

### 与同站另一篇的分工

同一博客在 2026-12-08 还发过 Unhobbling agent harnesses，那篇从评测者角度量「给模型添堵的结构要多花多少钱」（成本数字见该文，本篇不转引具体值）；这一篇是模型厂商自己开出的「该怎么设置」清单，几乎不给成本，只给一处抓捕率实测。两篇互补：一篇说该删什么、删了省多少，一篇说人退出后该把权力交给哪一层、怎么验收。读这一篇时不应期待效应量，而应期待一套可落地的交接与验收流程。

<details class="reading-detail">
<summary>溯源与自建内容清单</summary>

- 来源 URL：https://claude.dev/blog/rethinking-claude-code-best-practices/
- 作者：Lydia Hallie；类别：Playbooks；发布：2026-12-16；页面标注阅读时长 38 分钟。
- 抓取日期时间：2026-12-17（本机快照文件时间 2026-12-17 07:01）。
- 快照文件：raw/article-snapshot.html，360586 字节。
- SHA-256：9ae4be1bb32a6131d3cb1a6ad3f802202bf30ad37146405499119834a8de8dd0。
- 版本说明：无 PDF，网页文章；正文以 article-source.txt 纯文本为准，快照仅用于取图与核对。
- 配图版权：七张图均为原文页面视频的海报静帧，版权归原文作者与 claude.dev，本页转载用于说明，已在图注注明「视频静帧」。封面 cover-fig1-hires.png 为 fig01 原图、未缩放。
- 与原文的出入：原文 prompt 与 JSON 以英文代码块保留；正文叙述为简体中文转述，未改动数字与规则。原文未给成本、正常会话危险命令频率、线程数硬设置等，本页不补造。
- 本页自建内容清单：手算 10 处（04 章升级阈值最坏序列、05 章抓捕人数与倍数、06 章 deny 计数、11 章钩子计数与反馈截断两处、12 章 CODEOWNERS 计数、13 章五十轮下界与挖规则占比两处、14 章携带表计数、15 章退出码序列）；行间公式 6 个；卡片 3 张（paper-map、paper-contrast、paper-check）。凡标「教学重建」「自设」的式子与数均为本页假设。

</details>
