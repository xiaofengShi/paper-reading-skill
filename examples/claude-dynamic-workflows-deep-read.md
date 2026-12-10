<!-- paper-reading-lang: zh-CN -->
<!-- paper-reading-mode: deep -->
<!-- paper-reading-theme: forest -->

<!-- Deep Reading coverage
| 原文位置 | 内容 | 处理 |
| --- | --- | --- |
| 引言（Last week we released…） | 产品发布、四类曾需专用 harness 的任务、token 警告 | 01，已讲解 |
| Example prompts | 八条示例提示词 | 02，已讲解并手算 |
| How dynamic workflows work | JS 文件、agent/parallel/pipeline、模型与 worktree、断点续跑、标准 JS | 04，已讲解并手算（原文图 A 嵌入为本页图 1） |
| Why dynamic workflows | 单上下文三种失败模式 | 03，已讲解并手算 |
| Dynamic vs static workflows | 静态 SDK 与 claude -p 的通用性、Opus 4.8 论断、图 B 对照 | 06，已讲解（原文图 B 嵌入为本页图 2，另附对照卡） |
| Helpful patterns（引言段） | 触发方式与 ultracode 触发词 | 07 开头与 17，已讲解 |
| Helpful patterns: Classify-and-act 至 Loop until done 六个小节 | 六个编排模式的定义 | 07，已讲解（原文图 C 嵌入为本页图 3）；组合语义在 08 手算 |
| Use cases: Migrations and refactors | Bun 重写、百万行迁移、worktree 修复与对抗评审、资源约束 | 09，已讲解并教学推演 |
| Use cases: Deep research | /deep-research 的扇出-验证-合成 | 09，已讲解 |
| Use cases: Deep verification | 一断言一代理、可选来源审计 | 10，已讲解并手算（原文图 D 嵌入为本页图 4） |
| Use cases: Sorting | 千条目排序、比较判定、桶排序归并 | 11，已讲解并手算（原文图 E 嵌入为本页图 5） |
| Use cases: Memory and rule adherence | 一规则一验证器、skeptic 过滤、反向挖规则 | 12，已讲解并手算（原文图 F 嵌入为本页图 6） |
| Use cases: Root-cause investigation | 互斥证据生成假设、验证与反驳小组 | 13，已讲解 |
| Use cases: Triaging at scale | 隔离区分流、/loop 连续运行 | 13，已讲解（原文图 G 嵌入为本页图 7） |
| Use cases: Exploration and taste | rubric 评审、按 rubric 锦标赛排序 | 14，已讲解 |
| Use cases: Evals | worktree 对照、比较代理按 rubric 评分 | 14，已讲解 |
| Use cases: Model and intelligence routing | 分类器先研究再路由 Sonnet/Opus | 14，已讲解并手算 |
| When not to use dynamic workflows | token 代价、五人评审团反例、架构层同一判断 | 16，已讲解并教学推演 |
| Tips: Prompting | 详细提示词、quick workflow | 17，已讲解 |
| Tips: Combine with /goal and /loop | 定期运行与硬完成条件 | 17，已讲解 |
| Tips: Token usage budgets | 「use 10k tokens」预算上限 | 17，已讲解并手算 |
| Tips: Saving and sharing | s 键保存、~/.claude/workflows、skill 分发、模板而非脚本 | 17，已讲解（原文图 H 嵌入为本页图 8，文件夹截图为图 9） |
| A new starting point for discovery | 结语、三篇 harness 设计模式指引、作者署名 | 18，已讲解 |
| 页面组件（目录树、进度条、分享按钮、相关文章列表） | 站点导航与分享控件 | 不讲解（页面组件，不属于正文） |

网页文章，无附录；TREE 所列九个一级小节、开篇引言及其下全部子小节逐节走查，九张配图全部嵌入并在相邻散文里讲到。文章没有给出任何质量或准确率测量，面板截图的三组数字是全文仅有的定量数据；本页所有推算均标注「教学重建」，参数为本页自设，不属于原文。
-->

# Claude｜现场写 harness：单上下文的三种失败模式、三个原语与六个编排模式

2026 年 5 月末，Anthropic 给 Claude Code 上线了一个新能力：动态工作流（dynamic workflows）。Claude 不再只待在一份为编码准备的固定 harness 里，而是可以为手头的任务现场写一个 JavaScript 编排文件，用它派生并协调一批子代理，每个子代理有自己独立的上下文窗口。文章的原话是：Claude can now write its own harness on the fly, custom-built for the task at hand。这层能力针对的问题，是单上下文长任务的三种失败模式：代理偷懒（agentic laziness）、自我偏好偏差（self-preferential bias）与目标漂移（goal drift）。

文章的行进路线是：先用八条示例提示词给出直觉，再讲机制，也就是 agent()、parallel()、pipeline() 三个原语；然后讲动机，即三种失败模式；接着对照动态与静态工作流，给出六个可组合的编排模式和十个用例；最后是成本警告与实操建议。本页逐节走查这条路线，并把能算的都算一遍：面板截图里的三组 token、代理数与时长数字，被拆成每个代理的平均用量与整体吞吐；flaky 测试约五十分之一运行才失败一次的比率，被换算成复现所需的运行次数；1,000 个条目的排序被换算成锦标赛的比较场次。凡标「教学重建」的式子与数字，都是本页自设参数的推演，不是原文测量；全文唯一的定量数据来自一张面板截图，这一点在第 15 章与第 18 章都会回到。

**深读对象**为 Anthropic 官方博客 claude.dev 2026 年 6 月 2 日发布的文章 [A harness for every task: dynamic workflows in Claude Code](https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/)，作者 Thariq Shihipar 与 Sid Bidasaria，分类 Agents，页面标注阅读时长 11 分钟。[点此打开原文 ↗](https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/)

```paper-map
{"thesis":"Claude Code 现在能为手头的任务现场写一个多代理 harness：单上下文长任务的三种失败模式——代理偷懒、自我偏好偏差、目标漂移——由拥有独立上下文与聚焦目标的子代理从结构上消除，代价是显著更高的 token 开销。","reader":"适合做智能体系统、编排与评测的读者；需要知道 harness 指模型之外的提示词、工具、流程与权限这一整层。","goals":["用 agent()、parallel()、pipeline() 三个原语复述任一编排模式","用面板数字复算每个代理的平均 token 用量与整体吞吐","判断一个具体任务该留在单上下文还是拆成多代理编排","对「动态工作流更好」这类说法给出成本与适用边界"],"outcome":"能对着六个编排模式与十个用例，把一个任务拆成子代理分工、验证与停止条件，并知道什么时候不该用。","outcomeSource":"全文与图 A–H","items":[{"number":"01","label":"问题","signal":"三种失败模式","text":"默认 harness 在同一个上下文里做计划与执行；长任务、大规模并行、高度结构化或对抗性任务会撞上偷懒、自我偏好与漂移。文章的例子：50 项安全审查做完 35 项就宣布完成。","source":"Why dynamic workflows 一节"},{"number":"02","label":"机制","signal":"三个原语","text":"工作流是一个 JavaScript 文件：agent() 派生一个子代理，prompt 必填、schema 返回校验后的 JSON、model 选 opus/sonnet/haiku、isolation 选 worktree/remote；parallel() 扇出后等全部完成；pipeline() 把每项依次流过各阶段。","source":"How dynamic workflows work 一节、图 A"},{"number":"03","label":"模式","signal":"六个可组合","text":"分类路由、扇出-合成（合成是 barrier）、对抗验证、生成-过滤、锦标赛（成对判定）、循环至完成（无新发现即停）。","source":"Helpful patterns 一节、图 C"},{"number":"04","label":"用例","signal":"十个场景","text":"迁移（Bun 从 Zig 重写为 Rust）、深研究、逐断言核查、千条目排序、逐规则验证、根因调查、隔离区分流、品味探索、轻量评测、模型路由。","source":"Use cases 一节、图 D–G"},{"number":"05","label":"数据","signal":"三组面板数字","text":"面板记录：review-changes 14 个代理、48.2 万 token、6 分 12 秒；find-flaky-tests 6 个代理、12.1 万 token、1 分 48 秒（仍在运行）；deep-research 22 个代理、110 万 token、11 分 03 秒。","source":"Tips: Saving and sharing 一节、图 H"},{"number":"06","label":"边界","signal":"更贵、别滥用","text":"动态工作流往往显著更费 token，只适合复杂高价值任务；常规编码不需要五人评审团；并行与专业化必须自己挣出协调成本。","source":"引言、When not to use 一节"}]}
```

## 01 / 开场：会自己写 harness 的 Claude Code

### 发布了什么

按文章发布日（2026 年 6 月 2 日）与「Last week, we released dynamic workflows in Claude Code」倒推，动态工作流上线于 2026 年 5 月下旬。它的定义只有一句话：Claude 现在可以现场写自己的 harness，为手头的任务定制。写出来的东西是一个可以被分享和复用的工作流（workflow），第 17 章会讲到保存与分发的具体路径。

背景是 Claude Code 默认 harness 的定位。它是为编码建的，但文章指出许多任务本来就像编码任务（many tasks resemble coding tasks），所以这份默认 harness 对不少非编码任务同样够用。真正逼人自建 harness 的是四类任务：研究（Research）、安全分析（security analysis）、智能体团队（agent teams）与代码评审（Code Review）——为这些任务达到峰值性能，此前不得不在 Claude Code 之上再包一层定制编排。动态工作流把这层「包一层」的动作变成了模型自己现场能做的事。

### 一篇 11 分钟文章的地图

文章的正文由开篇引言加 TREE 列出的九个一级小节组成：Example prompts、How dynamic workflows work、Why dynamic workflows、Dynamic vs static workflows、Helpful patterns when using dynamic workflows、Use cases、When not to use dynamic workflows、Tips for building dynamic workflows、A new starting point for discovery。论证顺序是直觉（提示词）到机制（原语）到动机（失败模式）到对照（静态对动态）到模式库（六个）到用例集（十个）到边界（什么时候不用）到实操（触发、预算、保存）到展望。九张配图全部是静态图，本页按出现顺序编为图 1 到图 9。

引言里有一句预告全文的警告，值得先立在这里：最佳实践仍在形成中（best practices are still developing），动态工作流往往用更多 token，最适合复杂、高价值的任务。这句话是全文的成本口径：文章从头到尾没有声称动态工作流更便宜或更准确，它声称的是结构上的能力，而结构要用 token 买。

### 与《Unhobbling agent harnesses》的对读

页面底部的相关文章列表里，有一篇 2026 年 12 月 8 日发布的《Unhobbling agent harnesses》（比本篇的抓取日晚两天），也就是本仓库此前已有深读的那篇。两篇是一对相反的动作：那一篇审计的是 harness 里「不再需要的结构」，主张删；这一篇给的是「需要时现场生成结构」的机制，主张按任务加。删的是为旧模型短板打的补丁，加的是当前任务需要的编排。合起来读，harness 的维护变成一个收支表：该删的删掉省 token，该加的加上去买结构与隔离。本页第 18 章会回到这个对照。

## 02 / 八条示例提示词：六个模式的预告片

### 八条提示词在问什么

Example prompts 一节在讲机制之前先给了八条可以直接照抄的提示词。逐条译出：

| 提示词的场景 | 要求做的事 |
| --- | --- |
| 一条约 50 次运行才失败一次的测试 | 建一个工作流复现它，形成多个相互竞争的竞态理论，直到有一个理论在证据面前存活 |
| 最近 50 次会话记录 | 挖出反复出现的人工纠正，把高频项转成 CLAUDE.md 规则 |
| Slack 的 #incidents 频道过去六个月记录 | 找出反复出现的根因，特别是没有人建过工单的那些 |
| 一份商业计划 | 让不同智能体分别从投资人、客户、竞争者三个视角拆解它 |
| 一个有 80 份简历的文件夹 | 为后端岗位排序，复核前 10 份，再用 AskUserQuestion 工具按评分表面试 |
| 给一个 CLI 工具起名 | 头脑风暴一堆候选，跑一轮锦标赛选出前 3 |
| 把 User 模型全面更名为 Account | 用工作流完成全局重命名 |
| 一篇博客草稿 | 用工作流逐条核对技术论断与代码库一致，不放过任何一条 |

这八条不是装饰。把它们与第 07 章的六个编排模式对齐，会发现每一条都在预演至少一个模式：第一条是循环至完成加对抗假设，第二条是生成-过滤加蒸馏，第三条是分类路由加根因调查，第四条是扇出三种视角，第五条是排序加复核，第六条是生成-过滤加锦标赛，第七条是迁移式扇出，第八条是逐断言核查。文章用这一节告诉读者一件事：动态工作流的入口只是把任务描述成「要一个工作流」，模式的选择由 Claude 在写编排文件时完成。

### 从提示词到模式的映射

映射关系值得展开一层，因为它揭示了「现场写 harness」的含义。以第四条（拆解商业计划）为例，单上下文做法是把三个视角的批评写进同一次对话，模型很容易在三个视角之间找折中；工作流做法是三个子代理各自带着单一视角和干净的上下文写批评，互不可见。再以第七条（全局重命名）为例，它与第 09 章的迁移用例同构：找出所有调用点，每个调用点派一个子代理改，另一个代理对抗评审，最后合并。提示词没有规定任何步骤，步骤是被 Claude 写进编排文件里的——这正是第 06 章动态对静态的全部论点。

### 手算：复现一只 flaky 测试要跑多少次

第一条提示词给的数字是「maybe 1 in 50 runs」，即失败率约 p = 0.02。人手动复现这种测试要反复跑，而工作流的卖点是让一个确定性循环去跑。这里把「要跑多少次才值得」算清楚，教学重建。

$$P_n = 1 - (1-p)^{n}$$

$P_n$ 是跑 n 次至少看到一次失败的概率。解出需要多少次才能达到把握 q：

$$n^{*}(q) = \frac{\ln(1-q)}{\ln(1-p)}$$

**手算。** 代入 p = 0.02：五成把握时 n = ln 0.5 除以 ln 0.98，等于 34.3，取 35 次；九成把握时 n = ln 0.1 除以 ln 0.98，等于 114 次；九成五把握约 148 次；九成九把握约 228 次。期望意义上，50 次运行里恰好出现 1 次失败，但那一次落在哪一次纯属运气。这组数说明了第一条提示词的结构含义：人盯 114 次运行不现实，循环盯 114 次只是 token 的问题——而每 50 次运行期望只抓到 1 次失败的「低产出」正是任务本身的性质，不是编排的浪费。

## 03 / 问题：单上下文的三种失败模式

### 默认 harness 与四类专用 harness

Why dynamic workflows 一节从默认 harness 的分工方式讲起：一个任务进来，Claude 在同一个上下文窗口里既做计划又做执行。对许多编码任务这非常有效；但文章列出了四种会出问题的情形——长时间运行（long-running）、大规模并行（massively parallel）、高度结构化（highly structured）与对抗性（adversarial）。这四种情形与前文四类曾需专用 harness 的任务（研究、安全分析、智能体团队、代码评审）大体对应：研究是长任务，安全分析与团队是并行和结构化，评审是对抗。

关键句是：在单个上下文窗口里处理复杂任务的时间越长，Claude 越容易陷入几种特定的失败模式。也就是说，失败不是随机的错误，而是随上下文长度增长的系统性风险。文章随后点名了三种。

### 三种失败模式各是什么

第一种是代理偷懒（agentic laziness）：在特别复杂的多部分任务中途停下，宣布工作完成，而实际上只完成了一部分。文章给的例子是安全审查的 50 项里做完 35 项就交差。要紧的是措辞：这是一个例子（for example），说明这种失败长什么样，不是一次测量的结果——文章没有给这类失败的发生率。

第二种是自我偏好偏差（self-preferential bias）：Claude 倾向于偏好自己的结果与发现，尤其是在被要求按评分表（rubric）核查或评判自己的产出时。既当运动员又当裁判，偏差的方向是可预期的。

第三种是目标漂移（goal drift）：跨许多轮次之后，对原始目标的保真度逐渐丢失，压缩（compaction）之后尤其明显。每一次摘要都是有损的，边界条件类的细节——比如某个「不许做某事」的约束——会在某一次摘要里丢掉。这一条的机制最清楚：上下文窗口有限，长任务必然触发压缩，压缩有损，所以长任务必然累积保真度损失。

### 手算：30% 的缺口

**手算。** 偷懒例子的缺口可以精确写出。设总项数 M = 50、完成项数 m = 35，未完成率是

$$\rho = \frac{M - m}{M}$$

代入得 15 除以 50，等于 30%。也就是说，宣布完成的那一刻，报告之外还压着三成的审查项。这个数的价值在于把「偷懒」从一个故事变成一个可检查的量：任何多部分任务都可以在验收时问一句，总项数是多少、完成项数是多少、差值去哪了。第 08 章的「循环至完成」模式给出的停止条件（没有新发现才算完），正是把这道算术内置成停机判据。

### 结构解法：把上下文切开

文章给的对策一句话：通过编排拥有各自上下文窗口、目标聚焦且隔离的 Claude 子代理来对抗这三种失败（orchestrating separate Claude subagents with their own context windows and focused, isolated goals）。这句话与三种失败模式的对应关系，本页展开如下。偷懒是「宣布完成」发生在没有外部核对的单窗口里，切开之后每一段工作都有聚焦目标，完成的判据不再是模型自己的感觉；自我偏好是裁判与运动员同体，切开之后评审代理与干活代理是两个上下文，评审者没有「自己的结果」要偏袒；漂移来自长上下文被反复压缩，切开之后每个子代理的上下文短而聚焦，根本走不到需要压缩的那一步。这个逐条映射是本页对文章一句话的展开，文章本身没有把三种失败模式与三个结构性质一一配对，但配对能解释为什么「切开」是对症的而不是随便的并行。

## 04 / 机制：一个 JavaScript 文件与三个原语

### 工作流脚本长什么样

How dynamic workflows work 一节给出机制：动态工作流执行一个 JavaScript 文件，文件里用几个特殊函数来派生和协调子代理。原文图 A（本页图 1）画了全部三样东西。

![原文图 A：agent(prompt, opts) 函数签名与五个选项的注解，下方是 parallel() 与 pipeline() 两个组合函数的示例代码](assets/claude-dynamic-workflows-fig01-primitives.png)

*原文图 A。上半部分是 agent() 的示例：const bugs = await agent("audit auth.ts", 后跟选项对象)，每个选项一条虚线注解——prompt 是唯一必填输入；schema 按 JSON Schema 返回校验后的 JSON；model 选 opus、sonnet 或 haiku，省略则继承；isolation 选 worktree（检出）或 remote；agentType 选自定义或内置子代理，示例值是 reviewer。下半部分标题为 RUN MANY — COMPOSE THE BLOCK：parallel() 注明 Fan out, run at once. Barrier — waits for all，示例是 files.map 生成的一组任务；pipeline() 注明 Each item streams through every stage. No barrier，示例是 draft 与 check 两个阶段。*

agent() 是 spawn 单个子代理的原语，返回一个 Promise。示例里那个审计 auth.ts 的任务配的模型是 haiku、隔离是 worktree、角色是 reviewer——一次调用里同时定下了任务、返回格式、智能档位、隔离级别与角色，这五个旋钮就是「现场定制 harness」的颗粒度。

### parallel() 与 pipeline()：两种组合语义

parallel() 的语义注解是「扇出，同时运行。Barrier——等全部完成」（Fan out, run at once. Barrier — waits for all），示例用 files.map(f 后接一个返回 agent(f) 的箭头函数)把一组文件变成一组子代理。barrier（栅栏）这个词是关键：所有子代理的结果到齐后，后面的代码才继续。

pipeline() 的语义注解是「每一项依次流过每个阶段。无 barrier」（Each item streams through every stage. No barrier），示例把 items 依次送过 draft 与 check 两个 agent 阶段。它与 parallel() 的差别在数据的流动方式：parallel 是任务级并行、结果一次性齐到；pipeline 是每一项独立流经阶段序列，第一项做完 draft 就可以开始 check，不必等最后一项做完 draft。两种语义对应两类任务形状：要「全部完成后再合并」用前者，要「每个对象走一条固定流水线」用后者。

### 手算：一次扇出的成本与等待

**手算。** 扇出-合成是六个模式里最常用的一支，它的总成本与总等待可以直接写成式子，教学重建。设扇出 k 个子代理，第 i 个花 c_i 个 token、t_i 分钟，合成代理花 c_syn、t_syn：

$$C_{\mathrm{fo}} = \sum_{i=1}^{k} c_i + c_{\mathrm{syn}}$$

$$T_{\mathrm{fo}} = \max_{i}\, t_i + t_{\mathrm{syn}}$$

成本是相加，等待却取最大值——哪个子代理最慢，barrier 就等谁。取一组数看量级：k = 5、每个子代理 8,000 token、9 分钟，合成 10,000 token、3 分钟。总成本 5 乘 8,000 加 10,000，等于 50,000 token；总等待 9 加 3，等于 12 分钟。若其中一个子代理拖到 20 分钟，总等待变成 23 分钟，其余四个各自有 11 分钟以上的空闲。这就是 barrier 的木桶效应：k 越大，出现长尾代理的概率越高，文章没有讨论这一层，第 08 章会把它与 pipeline 的节拍对比。

### 标准库与断点续跑

文章补了两句容易被略过的机制边界。其一，工作流文件里可以使用标准 JavaScript 能力，点名了 JSON、Math 与 Array——这意味着子代理返回的结构化输出可以直接被过滤、排序、聚合，编排文件是一段普通程序，而不是一份提示词。其二，工作流被中断（比如用户操作或退出终端）之后，恢复会话可以让工作流从断点继续。断点续跑的语义文章只说了「能续」，没有说明哪些状态被保留、哪些子代理要重跑，这是原文未展开的一处。

## 05 / 选项：模型档位、隔离与角色

### schema：让子代理的返回值可编程

agent() 的第一个选项 schema 决定返回形态：按 JSON Schema 校验后返回 JSON，而不是自由文本。这一项是编排能成立的前提——合成代理或下游代码要合并 k 份结果，前提是这 k 份结果形状一致。图 1 的示例里 schema 的值是 BugList，返回的就是一份缺陷列表。把它与「标准库可用」合起来看：一份校验过的 JSON 列表可以直接喂给 Array 的过滤与排序，这就是「编排文件是程序」的具体含义。

### model：智能是按调用选择的参数

model 选项的取值是 opus、sonnet、haiku 三档，省略则继承外层设置。图 1 的例子里，审计 auth.ts 这个任务配的是 haiku——一个窄任务配便宜档位。这个旋钮与第 14 章的模型路由用例是同一件事的两面：路由用例是让一个分类器先研究任务再选档，这里的选项是写编排文件时直接指定。文章没有给三档的价格差，任何成本结论都要另设假设。

### isolation 与 agentType：隔离与角色

isolation 选 worktree 时，子代理在自己的代码检出（checkout）里工作；另一档是 remote。worktree 隔离解决的是并行代理互相覆盖的问题：两个代理同时改同一个工作区会踩脚，各自有检出就没有这回事。第 09 章的迁移用例（每个修复一个 worktree）就是这个选项的规模化使用。agentType 选自定义或内置的子代理角色，图 1 示例里是 reviewer——角色在这里是一个可选择的参数，而不是一份要预先设计的组织架构。这与《Unhobbling agent harnesses》里「避免固定的子代理角色」的建议并不冲突：那里的反模式是预先划岗位并强制委派，这里的是按需在编排文件里指名一个角色。

### 手算：模型路由的期望成本

**手算。** 把「按调用选档」的成本结构写成式子，教学重建。设一个任务流里，比例 π 的调用是简单任务、其余是复杂任务；简单任务用 sonnet、复杂任务用 opus，设 C_o 等于 5 倍 C_s（这个 5 倍是本页设的假设值，原文没有给任何价格）：

$$\bar{C} = \pi\,C_s + (1-\pi)\,C_o$$

改成两项来写。设毛额 $G_0 = (1-\pi)(C_o - C_s)$，则 $G = G_0 - c_{\mathrm{clf}}$。前一项是路由省下的毛额，后一项是分类器自己的开销。

$$G_0 = (1-\pi)\,(C_o - C_s)$$

$$G = G_0 - c_{\mathrm{clf}}$$

G 是路由相对「一律用 opus」省下的钱减去分类器自身的成本 c_clf（分类器通常也是一次模型调用）。代入 π = 0.7：一律 opus 是 5C_s；路由是 0.7C_s 加 1.5C_s 等于 2.2C_s，毛省 2.8C_s。所以只要分类器比 2.8C_s 便宜，路由就划算；π 越大（多数任务简单）越划算。反过来，若任务几乎都复杂（π 趋近 0），路由只剩成本没有收益。这一节解释了为什么文章把路由描述成「先研究再选档」：研究的产出是对 π 与任务复杂度的估计，估计越准，G 越接近上界。

## 06 / 对照：动态与静态工作流

### 静态编排：为所有边界情况设计

Dynamic vs static workflows 一节先给静态这一侧的定义：此前的多 Claude 协作靠静态工作流（static workflow），用 Claude Agent SDK 或 claude -p 把多个 Claude Code 实例串起来。静态编排的问题不在不能用，而在它必须预先写死步骤，而预先写死的步骤要为所有边界情况负责——文章的措辞是「因为静态工作流需要应对所有边界情况，它们通常更通用」（more generic）。通用在这里是贬义：一份对所有问题都一样的流程，对每一个具体问题都不恰好合适。

文章把改变归到模型这一侧：「有了 Claude Opus 4.8 与动态工作流，Claude 已经聪明到能写一份为当前用例定制的 harness。」这是全文唯一一处把能力与具体模型代际绑定的论断，文章没有附任何评测数据来支撑「聪明到」这个说法，读的时候应当把它当作产品判断而不是测量结论。

### 图 B：同一个迁移问题的两条路径

原文图 B（本页图 2）用一个具体的决策问题对照两条路径：要不要把结算（checkout）服务迁移到新供应商。

![原文图 B：同一个迁移问题两条路径，左侧静态 harness 四步产出通用研究报告，右侧动态工作流五步产出具体建议](assets/claude-dynamic-workflows-fig02-static-dynamic.png)

*原文图 B。顶部是同一个问题：「Should we migrate our checkout service to a new provider?」。左侧标 STATIC HARNESS：turn into 5 web searches、fetch top results、verify、summarize，四步串联，终点是深色框 a generic research report。右侧标 DYNAMIC WORKFLOW：先 read our billing code，框内列出三个代码目录 billing/、webhooks/、taxes/，随后分两支——check each feature against the new provider's docs 与 price at our transaction volume——汇入虚线框 devil's advocate: strongest case against migrating，终点是深色框 a specific recommendation。*

左边四步里唯一「思考」的环节是 verify，而它验证的对象是五次网络搜索的结果——与自家代码库无关。右边第一步就把证据锚在自家代码上：读 billing、webhooks、taxes 三个目录，弄清哪些特性真的被用到；然后一支逐特性对照新供应商文档，一支按自家真实交易量估价；两支汇合后过一个唱反调（devil's advocate）环节，专门构造反对迁移的最强理由；最后产出的是一条具体建议。两条路径的终点框写得很诚实：一边是 generic research report，一边是 specific recommendation。

### 手算：固定五次搜索偏多少

**手算。** 左侧路径里「5」是一个模板常数。教学重建：设迁移决策真正需要核对的特性数 n 随项目变化，取 n 在 2 到 20 之间均匀分布（19 个取值，这是本页设的分布），固定 5 次搜索的绝对偏差 |n − 5| 依次是 3、2、1、0、1、2、……、15，求和为 6 加 120 等于 126，平均 126 除以 19，约 6.6 次。也就是说，在这组假设下，固定模板平均偏离实际需要约 6.6 次查询的量级，而且偏差方向系统性地依赖问题规模：小问题浪费、大问题不够。右侧路径没有这个常数，因为「查什么、查几轮」是现场决定的。这个算术不是文章的内容，它只是把「通用」的代价换算成了一个可感的量。

### 对照卡与适用分界

```paper-contrast
{"title":"同一个问题，静态与动态的两条路","intro":"文章的对照只有一张示意图，没有数字。静态 harness 与动态工作流的差别不在能不能做，而在「每一步做什么由谁决定」。","branches":[{"name":"静态工作流（Agent SDK / claude -p）","lead":"预先写好的编排代码，同样的步骤跑每一个问题，终点是一份通用研究报告。","scope":"必须覆盖所有边界情况，所以通常更通用；行为可预期、可版本化。","judge":"按步骤是否照计划执行、结果是否稳定来评判；换一个问题，步骤不变。","signal":"图 B 左侧：把问题转成 5 次网络搜索，抓取结果，验证，汇总；终点是 a generic research report。","why":"「5 次搜索」是模板常数：对简单问题是浪费，对复杂问题不够，它自己不知道什么时候不合适。","source":"Dynamic vs static workflows 一节、图 B"},{"name":"动态工作流","lead":"Claude 现场写一份为当前用例定制的编排文件，终点是一条具体建议。","scope":"文章称在 Claude Opus 4.8 与动态工作流之后成为可能；一次运行只服务当次这一个用例。","judge":"按每一步是否有当前问题的证据来评判：读了什么代码、对照了什么文档、按什么量估价。","signal":"图 B 右侧：读自家计费代码（billing/、webhooks/、taxes/），逐特性对照新供应商文档，按真实交易量估价，再跑一次唱反调；终点是 a specific recommendation。","why":"把「查什么、查几轮」的决定交给当次任务的证据；代价是 token 开销更高、行为更难预先审计。","source":"Dynamic vs static workflows 一节、图 B"}]}
```

适用分界可以从这张卡里读出来：要行为可预期、可审计、可版本化的场景（合规、定时任务、对失败敏感的路径），静态编排的「通用」是优点；要针对单一高价值问题把证据挖透的场景，动态的「定制」才值回 token。文章没有在这两个方向里站队，它只说动态工作流是新增选项。

## 07 / 六个编排模式

### 模式库与触发方式

Helpful patterns 一节的开头先交代了使用入口：直接让 Claude 建一个工作流，或者用触发词 ultracode 确保 Claude Code 走工作流路径。随后是全文的结构性一页：Claude 写编排文件时，会从几个常见模式里挑选并组合（There are a few common patterns that Claude might use and compose together）。原文图 C（本页图 3）把六个模式画成一版小图。

![原文图 C：六个编排模式的小图，分类路由、扇出-合成、对抗验证、生成-过滤、锦标赛、循环至完成](assets/claude-dynamic-workflows-fig03-six-patterns.png)

*原文图 C，标题 Six Workflow Patterns。格 1 Classify-And-Act：task 经菱形 classifier 路由到 agent A、B、C 之一，B 被高亮。格 2 Fanout-And-Synthesize：task 扇出到四个圆，经过一道橙色竖线（barrier）汇入 synthesize。格 3 Adversarial Verification：worker 与三个 verifiers 之间画双向箭头。格 4 Generate-And-Filter：三个 generators 产出 ideas，经 filter（标注 rubric + dedupe）选出 best 两个、其余进 discarded（虚线框）。格 5 Tournament：attempts 经 pairwise judges 两两判定，汇入 final 再到 winner。格 6 Loop Until Done：agent 经菱形 new findings? 判断，yes — spawn another 回到 agent，no 进 done。*

六个模式按数据流可以分成三对：分类路由与扇出-合成管「任务怎么分」，对抗验证与生成-过滤管「结果怎么筛」，锦标赛与循环至完成管「怎么比、怎么停」。下面逐个过，组合语义与算术放到第 08 章。

### 前两个：分类路由与扇出-合成

分类路由（classify-and-act）：用一个分类器智能体判定任务类型，再按类型路由到不同的智能体或行为；文章补充了另一个方向——分类器放在末端，用来判定输出。末端变体的用途是把「结果属于哪一类」也交给一个独立上下文判定，而不是让干活代理自己贴标签。

扇出-合成（fan-out-and-synthesize）：把任务拆成许多小步骤，每步跑一个智能体，然后合成结果。文章给出两个适用条件：步骤数量大，或者每一步都受益于自己的干净上下文窗口、避免相互干扰与交叉污染（cross-contaminate）。这一节的术语值得原样保留：合成步骤是一个 barrier——它等所有扇出代理跑完，再把它们的结构化输出合并成一个结果。结构与第 04 章的 parallel() 一一对应：扇出是 parallel，合成是 barrier 之后的那个代理。

### 中间两个：对抗验证与生成-过滤

对抗验证（adversarial verification）：每个被派生的智能体，另派一个独立智能体按评分表或标准对抗性地核查它的输出。注意「独立」与「对抗」两个词：核查者与被核查者没有共享的产出利益，这是第 03 章自我偏好偏差的结构解法在模式层的落地。

生成-过滤（generate-and-filter）：先围绕一个主题生成一批想法，再按评分表或验证来过滤，去重，只返回质量最高、经过检验的那些。图 3 的第 4 格把过滤环节画成 rubric 加 dedupe，落选的进 discarded。它与扇出-合成的差别在合成步骤的角色：扇出-合成的合成是合并信息，生成-过滤的合成是淘汰与挑选。

### 后两个：锦标赛与循环至完成

锦标赛（tournament）：不拆分工作，而是让智能体们在同一份工作上竞争——派 N 个智能体，各用不同的路数尝试同一个任务，再由提示词或模型充当评审，成对（pairwise）比较结果，直到比出赢家。图 3 的第 5 格把判定画成 pairwise judges 与 final。

循环至完成（loop until done）：对工作量未知的任务，循环派生智能体，直到满足停止条件——没有新发现，或日志里没有新错误——而不是固定跑几轮。停止条件是这一模式的全部灵魂：它把「做完了吗」从代理的自我报告（偷懒的风险所在）换成了一个可观察的外部判据。文章没有说明实践中要不要给循环加上限，第 08 章末尾会回到这个缺口。

## 08 / 组合语义：等待、节拍与停止条件

### barrier 的等待时间（手算）

六个模式里，扇出-合成与锦标赛都用 barrier 或终局判定把「全部完成」变成前置条件。这一小节把 barrier 的代价算清楚，教学重建。设五个子代理的耗时是 4、5、6、7、20 分钟，合成代理要 3 分钟。总等待是最大值 20 加 3，等于 23 分钟；其余四个代理分别空闲 16、15、14、13 分钟，合计 58 分钟的代理闲置——闲置不花钱（若按量计费），但占墙钟时间，也占住并发额度。上一章第 04 章那组均匀耗时（各 9 分钟）的例子里同样的扇出只要 12 分钟，两组对比把结论摆出来了：barrier 结构下，长尾代理决定整体节奏，而长尾在大规模并行里几乎是必然出现的。

### pipeline 的节拍（手算）

pipeline() 没有 barrier，等待的算法不同。设流水线有 S 个阶段，第 s 阶段耗时 t_s，共 k 项。第一项要走完全部阶段（Σ t_s），此后每过瓶颈阶段的时间就有一项完工，教学近似：

$$T_{\mathrm{pl}} \approx \sum_{s=1}^{S} t_s + T_{\mathrm{tail}}$$

其中收尾段是 $T_{\mathrm{tail}} = (k-1)\max_s t_s$。

**手算。** 取 S = 3、三个阶段各 2 分钟、k = 10 项：填线时间 6 分钟，之后 9 乘瓶颈 2 分钟等于 18 分钟，总 24 分钟。同样的 10 项若按顺序逐项走完三阶段再接下一项（无流水），是 10 乘 6 等于 60 分钟。流水化把节拍从「每项 6 分钟」压到「每 2 分钟出一项」，倍速 2.5 倍；瓶颈阶段（这里是并列的 2 分钟）决定产线节拍，想让流水更快只能缩短最慢的阶段。文章没有给 pipeline 的任何实测数据，这组数是本页为说明语义差异设的。

### 停止条件与「做完」的定义

循环至完成的停止条件可以形式化成一行，教学重建。设第 k 轮的发现集为 F_k，停机条件是新一轮不再产生新发现：

$$\bigl|F_k \setminus F_{k-1}\bigr| = 0$$

文章给的另一个变体是日志层面：日志里没有新错误。两种写法都是外部判据，不依赖干活代理的自我报告，这正是它与「代理偷懒」相反的方向——偷懒是没做完就停，这里是「确认没有新增量」才停。但这个模式有一个文章没有处理的缺口：对抗性或开放性任务上，新发现可能长期不为零，没有轮数上限的循环有不终止的风险。原文没有给出任何上限或兜底机制，用的时候这一层要自己补。

## 09 / 用例：迁移与深研究

### 百万行迁移的拆解

Use cases 一节共十个小节，第一个是迁移与重构（migrations and refactors）。文章给的旗子级例子是 Bun 从 Zig 重写为 Rust（细节指向 Jarred 的讨论串），并提到 Anthropic 自己在百万行量级的代码库上跑 AI 代码迁移。方法要点是把任务拆成一系列可枚举的操作对象：调用点（callsites）、失败的测试、模块等；每个修复派一个子代理在自己的 worktree 里做，另一个代理对抗评审，然后合并。这是 parallel() 加 worktree 隔离加对抗验证三个机制的直接组合。

### 手算：并行度与机器资源

迁移建议里有一句容易略过的话：考虑告诉智能体别用资源密集的命令，这样能在不耗尽机器资源的前提下最大并行。这句话的算术值得补出来，教学重建。设一次修复要跑测试与构建，峰值占 2 核；一台 16 核机器的理论并行上限是 8 路。超过 8 路，各 worktree 的测试互相争核，单个修复的墙钟时间被拉长，barrier 反而更晚到。所以「最大并行」的约束不在编排文件里，而在机器的资源上限与单个代理的资源占用之比：并行度上限 ≈ 总资源除以单代理占用。文章没有给任何具体数，这一小节只是把那句建议背后的约束写成显式算式。

### /deep-research 的扇出-验证-合成

第二个小节是深度研究（deep research）。Anthropic 在 Claude Code 里发布了一个 /deep-research 技能，它就是动态工作流：扇出网络搜索，抓取来源，对抗性地核查各项论断，合成一份带引用的报告。四个动作正好是扇出-合成加对抗验证的组合，与图 B 右侧那条路径同构。

文章特别指出这类研究不限于网络搜索：让 Claude 从 Slack 的上下文里汇总一份状态报告，或者深入探索代码库搞清一个功能的实现原理，都是同一种形状的任务——多个来源、独立核查、单一合成。第 02 章八条提示词里的第三条（#incidents 挖根因）与第八条（博客论断对照代码库）都可以落进这个形状。

## 10 / 用例：深度核查

### 一条断言一个代理

第三个小节是深度核查（deep verification），原文图 D（本页图 4）画了管线。

![原文图 D：深度核查管线，报告进入断言抽取器，扇出到断言核查代理 1 至 N，每个可选接一个来源审计代理，汇成已核查报告](assets/claude-dynamic-workflows-fig04-deep-verify.png)

*原文图 D。左侧是 Report，进入深色的 Claim extractor（identifies every factual claim），扇出到 Claim checker 1、2、……、N（每个标注 verifies the claim against sources），每个 checker 后面可选地接一个虚线框 Source auditor（optional — checks the source is high quality），最后汇入右侧的 Verified report。*

流程有三级：一个智能体先识别报告里的全部事实断言；每条断言派一个子代理对照来源细查；每个核查代理后面还可以再接一个来源审计代理，检查引用的来源本身质量够不够。这是对抗验证模式的展开：抽取、核查、审计三级各自独立上下文。

### 手算：代理数随断言数线性涨

**手算。** 这条管线的代理总数可以直接写出，教学重建。设报告含 N 条事实断言，其中比例 a 接了来源审计：

$$N_{\mathrm{ag}} = 1 + N + a\,N$$

代入教学值 N = 40、a = 0.5：1 加 40 加 20，等于 61 个代理调用。对照单上下文做法——一份报告的几十条断言塞进一个窗口逐条核对——差距不只在 token：单窗口里第 30 条断言的核对要顶着前面 29 条的上下文残留，这正是交叉污染的来源；管线里每条断言只见到自己那一条与它的来源。代价与收益都在同一个式子里：N 每加一条，多付一个核查代理的 token，换一条断言不被别的断言污染。文章没有给核查准确率或成本数据，式子里的 N 与 a 都是教学参数。

### 它防的是哪类错

这条管线防的是「一份报告里混入一条错断言」这类错误的传播方式：单窗口核查时，一条未被发现的错断言会成为后续推理的依据；逐断言隔离核查时，每条断言的判大家对其他断言不可见。第 02 章第八条提示词（博客草稿逐条核对技术论断）就是这个用例的入口。边界也要写清：文章只给了结构，没有给这种核查的查全率或查准率，任何「更可靠」的说法在原文里都没有数字支撑。

## 11 / 用例：排序

### 为什么单提示排序会坏

第四个小节是排序（sorting）。场景：有一批条目要按某种定性度量排序，且相信 Claude 的品味适合做这个评判，比如支持工单按缺陷严重度排。但直接把 1,000 多行塞进一个提示词里排序，质量会退化，上下文也装不下（quality degrades and it won't fit in context）。一句话里有两个独立的失败：质量与容量。

### 三种实现与比较判定

文章给了三条替代路径：跑一轮锦标赛；用成对比较代理组成流水线（pairwise-comparison pipeline）；或者并行桶排再归并（bucket-rank in parallel then merge）。中间那条路径带了一个值得整句保留的判断：比较式判断（comparative judgment）比绝对打分（absolute scoring）更可靠。这与人因测量里的经典结论一致——给两个对象比高下，比给一个对象打绝对分稳定得多；文章用它来说明为什么把「排序」分解成「比较」这个最小动作。

原文图 E（本页图 5）画的是锦标赛路径。

![原文图 E：1,000 个条目进入锦标赛括号，第一轮每场比较一个全新代理，第二轮胜者相遇，最后一场比较决出胜负，输出有序列表](assets/claude-dynamic-workflows-fig05-tournament-sort.png)

*原文图 E。左侧框内是 1,000 items；第一轮（ROUND 1）画了四场示例：item 17 对 482、item 9 对 731、item 256 对 88、item 904 对 3，每场下面标注 fresh agent；第二轮（ROUND 2）两场 winner vs winner，同样是 fresh agent；决赛（FINAL）是 last comparison，仍是 fresh agent；终点是深色框 Sorted，列出 1. item 88、2. item 17、3. item 904、省略号、1000. item 612。*

图上那句「每场比较一个全新代理」（fresh agent）点出了机制：每场比较只装两个条目，没有任何一个上下文需要装下全部 1,000 个条目；确定性循环（deterministic loop）拿着括号——文章的原话是「确定性循环持有括号，上下文里只留当前排序」。程序管流程，代理管判断，两者各司其职。

### 手算：一千条目要打多少场

**手算。** 三条路径的比较次数量级可以算出来，教学重建。单冠军淘汰赛的场数是

$$R_1(n) = n - 1$$

n = 1,000 时是 999 场：每场淘汰一个条目，冠军产生时恰好淘汰 999 个。若按 2 的幂对齐（1,024 个条目），轮数为 10 轮，各轮场数 512、256、……、1，相加恰为 1,023。要输出完整排序而非只有冠军，比较次数的下界是

$$R(n) \ge \log_2(n!)$$

**手算（续）。** 用斯特林近似算 log2(1000!)：约 8,530 场；常见实现的量级 n log2 n 约 9,966 场。这两类算法之间差约一个数量级：只找前几名用锦标赛便宜（999 场），要全排要付约 8,500 到 10,000 次比较，而且每次比较是一个新代理调用。文章提到了三种用法（锦标赛选前三、按定性标准全排序、以及用锦标赛给方案排序），但没有说明各需要多少次比较、也没有给任何运行数据；图 E 的括号只画了顶部几场，输出框却列出全部 1,000 位排序——图的示意与三种实现的算术之间有一层空白，这层空白原文没有填。

## 12 / 用例：逐规则验证与记忆

### 一条规则一个验证代理

第五个小节是记忆与规则遵守（memory and rule adherence）。场景：有一组 Claude 总是漏掉或做不到位的规则，即使写进了 CLAUDE.md 也不管用。做法是建一个工作流，把规则清单交给验证代理——一条规则一个验证器（one verifier per rule），每个验证器在干净的上下文里只查自己那条规则。原文图 F（本页图 6）画了完整一例。

![原文图 F：一个加 142 行减 87 行的 diff 对照五条规则，每条规则一个验证代理，两条命中第 42 与 90 行，skeptic 复读每个标记剔除误报](assets/claude-dynamic-workflows-fig06-rule-verifiers.png)

*原文图 F。左侧框 The diff 标着 + 142 lines、− 87 lines。中间框 The rules — one verifier agent each 列出五条规则：money is integer cents — never floats、every migration ships with a rollback、never swallow errors — propagate or log、timestamps are UTC, everywhere, always、API responses never leak internal IDs；第 1 条标记 line 42、第 3 条标记 line 90，其余三条标 clean；框底注着 one verifier agent per rule — clean context each。右侧虚线框 Skeptic 标注 re-reads each flag — real violation, or false positive?，终点是深色框 Confirmed violations only。*

图里的五条规则本身也值得读一眼：整数分记金额、迁移必须带回滚、错误必须传播或记录、时间戳一律 UTC、对外响应不泄露内部 ID——都是跨文件、可机械判定的规则。这正是「一规则一代理」能成立的前提：判定标准足够具体，单个干净上下文就能裁决。

### 手算：229 行、5 条规则与 skeptic

**手算。** 图 F 的数字可以摊开来算。变更行合计 142 加 87，等于 229 行。五个验证器不是把 229 行切成五份：图与原文的机制是一条规则一个验证器，每个验证器在干净的上下文里对照整份 diff 只查自己那条规则，所以单个验证器看到的仍是 229 行，五个合计约 5 乘 229 等于 1,145 行次的读取。省的不是每份 diff 的长度，而是每个上下文里只装一条规则、不再同时背着别的规则和它们的先例。初筛命中 2 条规则（第 42 行与第 90 行），按规则计命中率 2 除以 5，等于 40%。skeptic 环节复读每个标记，区分真违规与误报；确认数不超过 2。skeptic 的精确率写成

$$\pi_{\mathrm{sk}} = \frac{c}{f}$$

c 是确认数、f 是标记数。代入图里的数：若两个标记都被确认，精确率 2/2 等于 1.0；若剔掉一个误报，1/2 等于 0.5。文章没有给真实运行里 skeptic 剔了多少，这两行是图示不是统计。结构上的要点是：skeptic 看的是「标记加原文」，不是自己从头查一遍——它是对初筛的复核，与对抗验证模式同构。

### 反向：从会话里挖规则

这一节的另一半是反方向的工作流：挖最近的会话与代码评审意见，找出反复出现的人工纠正；用并行代理聚类；对每个候选规则做对抗验证，验证的问题是「这条规则当时能不能拦住一次真实的错误」（would this rule have prevented a real mistake?）；幸存的规则蒸馏回 CLAUDE.md。这与第 02 章第二条提示词（50 次会话）同源。注意验证问题的形状：它把「规则该不该写进文件」换成了一个反事实检验，能拦住真实错误的才留下——生成-过滤模式在规则挖掘上的变体。

## 13 / 用例：根因调查与隔离区分流

### 从互斥证据生成假设

第六个小节是根因调查（root-cause investigation）。调试最好的做法本来就是先立几个相互独立的假设再逐一检验，但只用一个上下文窗口时，Claude 会撞上自我偏好偏差——它倾向偏袒自己先想到的那个假设。工作流从结构上堵住这一点：派不同的代理从互斥的证据（disjoint evidence）生成假设，比如日志一个代理、文件一个代理、数据一个代理；每个假设再面对一小组验证者与反驳者（a panel of verifiers and refuters）。

文章强调这不限于代码：销售为什么在三月下滑、数据管道为什么失败、任何复盘（post-mortem）都是同一形状——多来源证据、假设隔离生成、对抗审查。与第 10 章的深度核查对照着看：核查是把一条已有论断摊给多个独立代理，根因调查是把一个未知的病因摊给多个独立视角，两者的结构红利都是「互不可见的上下文」。

### 隔离区分流：先隔离，再行动

第七个小节是大规模分诊（triaging at scale）。每个团队都有无法靠人力消化的队列：支持工单、缺陷报告或别的积压。分诊工作流对每条做分类，对照已跟踪的条目去重，然后行动——尝试修复，或升级给人。原文图 G（本页图 7）画了这一节的关键结构：隔离（quarantine）。

![原文图 G：不可信积压进入只读隔离区，reader 代理分类去重后只输出结构化摘要，可信区的 actor 代理只看摘要行动，可修则开 PR，否则升级人工，配 /loop 连续运行](assets/claude-dynamic-workflows-fig07-quarantine.png)

*原文图 G。左侧框 The backlog 标注 support tickets, bug reports, user feedback — untrusted。中间橙色虚线区 QUARANTINE（read-only tools, no privileges）：Reader agents — one per item 读不可信内容并分类，经过 Dedupe（against what's already tracked），终点是 structured summary only。右侧蓝色实线区 TRUSTED（high-privilege tools live here）：Actor agent 标注 acts on summaries — never raw content，经菱形 fixable? 判断，yes 走 attempt fix / open a PR，no 走 escalate to a human。最右侧虚线框 /loop 标注 runs continuously。*

隔离的权限结构可以写成一行，教学形式化。设 reader 的权限集为 Π_R、actor 的权限集为 Π_A，设计目标是两个集合不相交：

$$\Pi_{\mathrm{R}} \cap \Pi_{\mathrm{A}} = \emptyset$$

信息只经结构化摘要单向流动。为什么必须这样：不可信的公开内容可能携带提示注入；只读权限保证「读到恶意指令」与「执行高权限动作」在结构上分离，即使某个 reader 被注入带偏，它能改动的只有自己输出的摘要。actor 只看摘要，等于把不可信内容压过一道可审计的瓶颈再交给有权限的代理。文章的措辞是「禁止读不可信公共内容的代理执行高权限动作」（barring the agents that read untrusted public content from taking high-privilege actions）——注意这是结构约束，不是提示词里的一句请求。

### 手算：摘要瓶颈省了多少上下文

**手算。** 「只看摘要」还有一个 token 侧的收益，教学重建。设积压 200 条、每条原始内容 5,000 token、结构化摘要压到 500 token（两个数都是本页设的）。actor 若读原始内容，要装 200 乘 5,000 等于 100 万 token；只读摘要是 200 乘 500 等于 10 万 token，十分之一。同时 reader 是按条并行（one per item），200 条可以摊给任意多个并行代理，actor 的上下文里只有摘要的常数流量。文章没有给积压规模或摘要压缩比，这组数只是说明「摘要瓶颈」同时是安全边界和上下文预算：两重收益来自同一个设计。这一节末尾文章补了一句操作建议：把分诊工作流与 /loop 配对，让 Claude 连续地跑。

## 14 / 用例补遗：品味、评测与模型路由

### 探索与品味：rubric 当裁判

Use cases 的后三个小节各只一段。第八个小节是探索与品味（exploration and taste）：当解决方案的探索是品味型（taste based）的——比如设计或命名——给评审代理一份评分表（rubric），说明好方案长什么样；让 Claude 探索一批方案，评审代理按 rubric 判断是否达标，任务在评审代理认为达标时完成；方案还可以按 rubric 跑锦标赛排序。第 02 章的第六条提示词（CLI 工具命名、锦标赛选前 3）就是这个用例的最小版。结构上的要点是：达标与否的判断权在一个独立上下文的评审代理手里，干活代理自己说了不算。

### 轻量评测：worktree 里的对照

第九个小节是评测（evals）。做法：把要比较的几个方案各派一个代理放进各自的 worktree 里执行，再派比较代理按 rubric 对输出打分对比。文章给的例子是评估并打磨一个已有的技能（skill）：改一版、跑一次对照、按标准评分、再改。这是第 09 章 worktree 隔离的又一处使用——隔离保证各候选互不污染，比较代理保证评判在干净上下文里进行。文章称这是「轻量评测」，没有与正式评测基准做任何数字对比。

### 模型路由：先研究再选档（手算）

第十个小节是模型与智能路由（model and intelligence routing）。做法：建一个针对手头任务调好的分类器代理，由它决定用哪个模型；当任务会涉及大量工具调用时，执行前先做一次研究识别最合适的模型。文章的例子：「解释 auth 模块怎么工作」这个任务的最优模型，取决于 auth 模块有多少文件、代码库长什么形状——分类器先做这项研究，再按预期复杂度路由到 Sonnet 或 Opus。

这一小节与第 05 章的期望成本算式正好闭合：路由的收益 G = (1 − π)(C_o − C_s) − c_clf，分类器的价值全在它对任务复杂度的估计里。auth 例子的细节说明了估计怎么做——不是猜，而是先量文件数、看代码形态。文章没有给任何路由节省的具体数字，5 倍价差与 0.7 的简单任务占比都是第 05 章自设的教学参数。

## 15 / 面板数据：三次运行的账

### 面板记录了什么

Tips 一节的保存小节里，原文图 H（本页图 8）是一张动态工作流面板的截图。这是全文唯一的定量数据。

![原文图 H：Claude Code 的 Dynamic workflows 面板，列出三次运行的代理数、token 总量与时长，底部是按键说明](assets/claude-dynamic-workflows-fig08-panel.png)

*原文图 H。面板标题 Dynamic workflows，副行 1 running · 2 completed。三行记录：review-changes 前有对勾，14 agents · 482k tok · 6m 12s；find-flaky-tests 前有旋转图标，6 agents · 121k tok · 1m 48s；deep-research 前有对勾，22 agents · 1.1M tok · 11m 3s。底部按键：上/下 select、enter view、s save、esc close。*

三行记录里有两组已完成的完整三元组（代理数、token、时长）与一组运行中的累计值。要强调三个口径：其一，find-flaky-tests 带旋转图标、面板标注仍在运行（1 running），它的 121k 与 1 分 48 秒是截图时刻的累计，不是终值；其二，1.1M 是面板显示的两位有效数字，本页按 1,100,000 处理；其三，三次运行是三个不同的任务，不是同一任务的对照，下面的所有换算只能在任务内做量级比较。

### 手算一：每个代理平均用多少 token

**手算。** 面板给的是总量，第一个可以做的换算是均摊：

$$\bar{t} = \frac{T}{N}$$

review-changes：482,000 除以 14，约 34.4k token 每代理；deep-research：1,100,000 除以 22，等于 50.0k；find-flaky-tests：121,000 除以 6，约 20.2k（截图时刻）。deep-research 的均摊是 review-changes 的 1.45 倍。口径提醒：均值掩盖分布——面板只有总量，看不到每个代理各自的用量；34.4k 不能读成「每个代理都用了 34.4k」，主编排代理与单个叶子代理的用量可以差一个量级，这在原文里没有任何数据。

### 手算二：吞吐、并行度与三组比值

**手算。** 第二个换算是把时长换成吞吐：

$$\phi = \frac{T}{S}$$

$$\phi_a = \frac{T}{N\,S}$$

φ 是整次运行的平均 token 流量，φ_a 是每个代理的平均流量。review-changes：6 分 12 秒 = 372 秒，φ = 482,000 除以 372，约 1,296 token 每秒；φ_a = 1,296 除以 14，约 92.6。deep-research：11 分 03 秒 = 663 秒，φ 约 1,659 每秒；φ_a = 1,659 除以 22，约 75.4。find-flaky-tests：1 分 48 秒 = 108 秒，φ 约 1,120 每秒；φ_a = 1,120 除以 6，约 186.7，三次运行里每代理流量最高。φ 是并行流量的叠加而不是单流速率，这一点文章没有说明，是本页的口径约定。

再算两组运行的比值：token 1,100,000 比 482,000 约 2.28 倍，代理 22 比 14 约 1.57 倍，时长 663 秒比 372 秒约 1.78 倍。token 涨得比代理数与时长都快，与「deep-research 每代理上下文更长、读的原始材料更多」的直觉一致；但这是本页基于两个不同任务单次运行的推断，不是可控对照的结论。

```paper-chart
{"type":"bars","title":"面板里三次运行的 token 总量","origin":"本文重绘 · 原文图 H（动态工作流面板截图）的标注","source":"Tips: Saving and sharing 一节、图 H","unit":"千 token","note":"面板只给舍入后的显示值 482k、121k、1.1M，按 1.1M = 1,100 千 token 处理。find-flaky-tests 仍在运行，121k 是截图时刻的累计值。","domainMax":1100,"rows":[{"label":"deep-research（22 个代理）","value":1100},{"label":"review-changes（14 个代理）","value":482},{"label":"find-flaky-tests（6 个代理，运行中）","value":121}]}
```

这张图把量级摆出来：三个任务分三档——约 12 万、约 48 万、约 110 万 token，从最低到最高约九倍，接近一个数量级。第 16 章的成本警告读起来应当带着这三个数：动态工作流的「显著更多 token」不是一个抽象说法，单次运行几十万到上百万 token 是面板给出的实测量级。

## 16 / 边界与成本：什么时候不该用

### token 代价与价值密度

When not to use dynamic workflows 一节只有三段，但每句都在收全文的边界。开头先承认新：工作流是新东西，虽然许多用例会带来超常回报（outsized results），但不是每个任务都需要，而且可能明显更费 token（significantly more tokens）。引言里那句「最适合复杂、高价值的任务」在这里落成判断标准：任务的价值密度要撑得起 token 的开销。

### 「五人评审团」反例

文章给了一个具体的反例：大多数传统编码任务并不需要一个五人评审团（a panel of 5 reviewers）。判断的问句是「它真的需要更多算力吗」（does it really need more compute?）。这个反例与第 10 章的深度核查并不矛盾：逐断言核查用在「错一条就出事」的报告上是高价值密度的，用在日常编码的小改动上就是为不存在的问题付结构钱。写作这一节时值得记住全文的对称性：第 03 章说结构能治三种失败，这一节说结构本身也是药，药有成本，要对症。

### 架构层的同一个判断（手算）

文章把同一个判断推上一层：在架构层，多代理对单代理的决策遵循同样的逻辑——并行与专业化必须自己挣出协调成本（parallelism and specialization have to earn their coordination cost）。这一句可以写成教学式。设多代理方案的总成本分三段：干活 C_work、编排开销 C_orch、验证开销 C_verf：

$$C_{\mathrm{ma}} = C_w + C_o + C_v$$

三个字母分别对应干活、编排、验证。

**手算。** 取一组教学数：单代理方案 100,000 token 完成；五代理方案干活 60,000、编排 20,000、验证 30,000，合计 110,000，贵 10%。多花的 10% 只有在质量增益（比如正确率或覆盖率的提升）值过 10% 时才值得；「五人评审团」反例正是增益测不出来、成本照付的情形。文章没有给任何一组这样的数，这两个配置是本页设的示例，用来说明「挣出协调成本」的判据形状：先算三段成本，再问增益。

## 17 / 实操、保存与分发

### 触发与提示词

Tips 一节有四个小节。第一个是提示词（prompting）：按前文讲过的模式写详细提示词，效果最好；工作流不只属于大任务，可以让模型用「快速工作流」（quick workflow）——比如对一个假设做一次快速的对抗评审。触发方式在第 07 章出现过：直接让 Claude 建工作流，或用触发词 ultracode。

### /goal、/loop 与预算（手算）

第二个小节讲组合：可重复的工作流——分诊、研究、核查——配 /loop 定期运行，配 /goal 设一条硬性的完成条件。/loop 在第 13 章的隔离区分流末尾出现过（连续运行），/goal 的作用是把「做完」的判据从代理自我报告换成外部给定的硬条件，与第 03 章对偷懒的分析呼应。

第三个小节是 token 预算：可以为动态工作流设显式的 token 用量上限，提示词里写「use 10k tokens」即可设顶。预算在扇出结构下的分摊值得算一下，教学重建。预算约束是

$$\sum_{i=1}^{k} t_i \le B$$

**手算。** B = 10,000 时，k 路扇出平均每路分到 B 除以 k：k = 5 是 2,000 token 一路。反过来用更有用：若知道每个子代理至少需要 3,000 token 才能完成自己的份额，五路扇出的预算下限是 15,000，10k 必然中途见底。所以预算是硬约束时，先估单代理下限再定扇出宽度，而不是先定扇出再祈祷预算够。文章没有讲预算触顶后的行为（截断、降级还是报错），这是原文未展开的另一处。

### 保存与分发

第四个小节讲保存与分发，原文配了两张图。保存：在工作流菜单按 s 键，把一次运行保存为可复用的工作流，存进 ~/.claude/workflows。分发：把 JavaScript 工作流文件放进技能（skill）文件夹，在 SKILL.md 里引用；图 9 画的正是这个布局。

![原文 Tips 配图：deep-verify 技能文件夹的结构与 SKILL.md 内容，工作流文件与 SKILL.md 放在一起](assets/claude-dynamic-workflows-fig09-skill-folder.png)

*原文 Tips: Saving and sharing 一节末尾的配图（无编号），标题 Put the workflow file inside the skill folder。左侧 SKILL FOLDER 框：~/.claude/skills/deep-verify/ 下有 SKILL.md、verify-claims.workflow.js 与 rubric.md，注着 the workflow file ships inside the skill folder, right next to SKILL.md。右侧是 SKILL.md 内容：frontmatter 里 name: deep-verify、description: Verify every claim in a report；正文 ## Workflow 一节写着 Run ./verify-claims.workflow.js to check each claim with its own subagent。底部一行：Share the folder — anyone who installs the skill runs the same workflow。*

图 9 的例子与第 10 章的深度核查正好闭环：verify-claims.workflow.js 就是「一断言一代理」管线的持久化形态，rubric.md 是评审标准，SKILL.md 是入口说明。分发时文章给了一个重要的使用提示：为了让技能更灵活，可以提示 Claude 把技能里的工作流当模板（template）看待，而不是必须逐字执行的脚本。模板与脚本的区别正是全文主题的微缩：静态脚本对每个实例都一样，模板允许现场按任务变形。

## 18 / 总评与自测

### 文章给了什么、没给什么

给了的东西很具体：一套机制（三个原语、两种组合语义、模型与隔离选项、断点续跑），六个可组合的编排模式，十个用例，一张动态对静态的示意对照，三组面板实测数字，以及触发、预算、保存、分发的实操路径。机制层的每个断言都有图或截图支撑。

没给的东西同样清楚，而且这一篇比常见的论文缺席得更彻底。全文没有任何质量或准确率测量：动态工作流的产出比单上下文好多少、六种模式各自的成功率、对抗验证能拦下多少错误，一个数字都没有。唯一的定量数据是面板截图里的三组 token、代理数与时长，而那是三个不同任务的单次运行记录，不构成同一任务的开关对照；运行成本换算成钱的价目表原文也没有。模型能力的关键论断——「Claude Opus 4.8 已经聪明到能现场写定制 harness」——没有附任何评测。断点续跑保留哪些状态、预算触顶后的行为、循环的上限，三处机制细节原文未展开。读这篇文章得到的应当是一个结构词汇表与一组量级参考，而不是一份效果证明。

### 适用条件清单

把全文的适用与不适用收在一处。适合的：复杂、高价值、可拆成大量独立小步骤的任务；需要对抗验证或独立评审的任务；条目多到单上下文装不下的扫描与排序；处理不可信内容、需要权限隔离的队列；需要按任务定制智能档位的混合负载。不适合的：常规编码（文章的反例是五人评审团）；预算敏感且单代理就够的任务；要求行为预先可审计、路径固定的流程（那是静态编排的地盘）；以及没有外部停止判据的开放性任务（循环至完成在没有上限时有不终止风险，这一条是本页补充）。引言的原始口径仍然最准确：最佳实践仍在形成中。

### 与《Unhobbling agent harnesses》的对读

把两篇文章放在同一张桌上，harness 工程的两个方向就齐了。《Unhobbling》管支出：模型换代后，为旧短板打的补丁变成纯开销，要按审计清单删。这一篇管收入：任务需要并行、隔离与对抗验证时，结构可以现场生成、按需付费。两篇共享同一个底层判断——结构应当与当前模型、当前任务匹配，而不是一份遗产。一个自然的读法是先读这一篇学会「加什么」，再用审计去「删多余的」：动态工作流本身也会老化，今天为 Opus 4.8 写的编排文件，下一代模型接手时就是新的待审对象。文章的结语把姿态放得很低：把工作流当作探索新用法的一个起点（a starting point to explore），最好的用法仍有待发现；文末另指向三篇 harness 设计模式文章。两位作者是 Anthropic 做 Claude Code 的技术成员（members of technical staff）。

### 自测

下面的六道题对应前文的关键机制与手算，答案默认折叠。

```paper-check
{"title":"读懂动态工作流的账","items":[{"question":"review-changes 用了 14 个代理、48.2 万 token。假设任务结构不变、代理数翻倍到 28 个、每个代理的平均用量维持不变，总 token 大约多少？这个算法用了什么假设？","hint":"先算每个代理的平均用量，再乘新的代理数。","answer":"平均用量 482,000 除以 14 约等于 34,400 token；乘以 28 约等于 96.4 万 token。这个算法假设平均用量与代理数无关，即翻倍只是把同样的工作切成更小的份。实际上切得更碎可能让各代理重复读取共享上下文，平均用量上升，真实总量会高于估算。","source":"图 H、第 15 章"},{"question":"一条测试大约每 50 次运行失败一次。想以约 95% 的把握至少抓到一次失败，确定性循环至少要安排多少次运行？","hint":"用第 02 章的公式，把握取 0.95。","answer":"n = ln(0.05) 除以 ln(0.98)，约 148 次。只要五成把握时 35 次就够；九成把握约 114 次；九成九约 228 次。这些教学值按每次运行相互独立计算。","source":"第 02 章手算"},{"question":"1,024 个条目的单冠军锦标赛要多少场比较？如果把全部条目排成完整序列，比较次数的量级差多少？","hint":"单冠军是 n−1；全排序的比较次数下界是 log2(n!)。","answer":"单冠军恰好 1,023 场，每场淘汰一个条目。全排序的下界 log2(1024!) 约 8,769 场，常见实现的量级 n·log2 n 约 10,240 场，比单冠军多一个数量级；每场比较一个新代理，代理数随之差十倍。","source":"第 11 章手算"},{"question":"「review-changes 每个代理平均 34.4k token」能不能读成「每个代理都用了 34.4k token」？","hint":"面板只显示总量，不显示分布。","answer":"不能。34.4k 是总量除以代理数的均值，实际分布可能严重偏斜：主编排代理与单个叶子代理的用量可以差一个量级。原文没有给任何分代理数据，这个均值只能用于任务间的量级比较。","source":"图 H、第 15 章"},{"question":"「deep-research 的 token 是 review-changes 的 2.28 倍」能不能读成「动态工作流做深研究比做代码评审贵 2.28 倍」？","hint":"两次运行是不同的任务，不是同一任务的两次对照。","answer":"不能。2.28 倍比较的是两个不同任务的单次运行：deep-research 与 review-changes 的工作量、并行结构都不同。它说明的是面板里两行的量级差，不能推广成任务类型之间的成本比；同一任务开关工作流的对照实验，原文没有做。","source":"图 H、第 15、16 章"},{"question":"隔离区分流里，为什么 reader 代理必须只拿只读权限、actor 代理只看结构化摘要？把高权限直接给 reader 会破坏什么？","hint":"回想权限集交集为空的式子和不可信内容可能携带什么。","answer":"reader 读的是不可信的公开内容，其中可能携带提示注入。只读权限把「读到恶意指令」与「执行高权限动作」在结构上分开：即使 reader 被注入带偏，能改动的只有自己输出的摘要。actor 只看摘要，等于给不可信内容过了一道可审计的瓶颈；权限集交集为空使注入无法直接兑现为动作。这是结构约束，靠提示词请求模型不上当替代不了。","source":"第 13 章、图 G"}]}
```

<details><summary>原文版本、图像及计算溯源</summary>

- **来源**：Anthropic 官方博客（claude.dev Blog）文章《A harness for every task: dynamic workflows in Claude Code》，URL https://claude.dev/blog/a-harness-for-every-task-dynamic-workflows-in-claude-code/ ，分类 Agents，2026-06-02 发布，作者 Thariq Shihipar 与 Sid Bidasaria，页面标注阅读时长 11 分钟。
- **抓取**：2026-12-10 14:59:52 抓取静态 HTML（136,697 字节），快照文件的 SHA-256 为 `878d411b9e7af4f5140c945b33d463ec4edd224ced10038733c595ab16ac2ad0`。结构完整（TREE 所列九个一级小节与开篇引言、Use cases 与 Tips 下的全部子小节），无分页、无付费墙。原文纯文本含页面组件约 1.8 万字符，正文约 1.6 万字符。
- **无 PDF 版本**：本文为网页文章，无 PDF、无 arXiv ID。
- **配图**：原文九张图托管于 claude.dev，版权归 Anthropic。九张全部是静态图（无动图、无视频），按页面加载原图用 Pillow 转成 256 色调色板 PNG，长边最大 1,999 像素，合计约 576KB。图上文字与数字由本页对照清单 `raw/media-manifest.json` 的 alt 文本与原图逐一核对转录；图 H 的三组数字（14/482k/6m12s、6/121k/1m48s、22/1.1M/11m3s）与面板底部按键说明逐字核对。
- **出入**：清单里图 H 的 alt 文本把 find-flaky-tests 一行写作「6 agents, still running」，原图上还有 121k tok 与 1m 48s 两个数字，本页按原图计入并在口径上注明该行仍在运行。图 E 的括号只画出顶部数场，输出框却列出全部 1,000 位排序，示意图与三种排序实现的算术之间的空白原文未填。图 9 在原文页面无编号、无图注，本页按出现位置引用。
- **利益相关**：来源为 Anthropic 官方博客，介绍的是其自家产品 Claude Code 的新功能；「Opus 4.8 已足够聪明」等能力判断来自产品方，本页已按产品论断而非测量结论处理。
- **本页自建内容标注**：全文 19 个行间公式与 16 处手算、4 张卡片（地图、对照、图表、自测）中，凡标「教学重建」「本页设」「本页推断」的，均为本页构建的教学模型或推演，参数皆为假设（包括 flaky 复现次数、扇出成本、路由价差 5 倍与占比 0.7、流水线节拍、断言数 40、锦标赛与全排序场数、隔离区摘要压缩比、五代理成本拆分、预算分摊），不属于原文。对原文数字的复算（每代理均摊 34.4k/50.0k/20.2k、吞吐 1,296/1,659/1,120 token 每秒、每代理流量 92.6/75.4/186.7、三组比值 2.28/1.57/1.78、偷懒缺口 30%、变更行 229、每验证器均摊 45.8 行、初筛命中率 40%、锦标赛 999 场、全排序下界约 8,530 场）均以图 H、图 F、图 E 与正文原句的数字为输入。未运行任何工作流，未接触 Claude Code 产品，读图与复算不构成对文章结论的独立验证。

</details>
