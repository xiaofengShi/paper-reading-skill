<!-- paper-reading-lang: zh-CN -->
<!-- paper-reading-mode: deep -->
<!-- paper-reading-theme: forest -->

<!-- Deep Reading coverage
| 原文位置 | 内容 | 处理 |
| --- | --- | --- |
| 引言、FIG A、FIG B | mod 的定义、与 settings 等扩展点的分工、2.1.287 起默认开启 | 01，已讲解；图 A、B 未单独配图，见文末 omission |
| HOW A MOD WORKS：插件结构、hook 形状、链、三动作 | register/on、next(e)、observe/rewrite/answer、事件集、沙箱 | 02–03，已讲解（「Hooks form a chain」示意图嵌入） |
| HOW A MOD WORKS：与 settings hooks 的差别、Claude Code 自用 | 常驻与每事件进程的差别；AGENTS.md 与 /diff 也由 mod 实现 | 03、16，已讲解 |
| BUILD YOUR FIRST MOD：概述、预报表、FIG C | Token Weather 的目标、五个桶、18%/67%/81% | 04、07、08，已讲解（图 C 嵌入） |
| The shortcut | 让 Claude 写 mod、热重载、会话内临时目录 | 04，已讲解 |
| Step 1：Create the folder | 目录、plugin.json、hooks.json | 04，已讲解 |
| Step 2：Draw something | AbovePrompt、ui.render、ui.resolve | 04，已讲解 |
| Step 3：Read real numbers and keep them in state | usage 三字段、state、类型契约、订阅重绘 | 05–06，已讲解 |
| Step 4：Draw the forecast | 整模块、分桶、short()、sparkline、宽度门槛 | 07–09，已讲解 |
| Step 5：Validate and test | validate 输出、测试桩、36,100→134,400、四条断言 | 10，已讲解 |
| Step 6：Share it | marketplace.json、本地两条命令 | 11，已讲解 |
| SHARING YOUR MOD | 三条安装命令、同权代码、目录提交 | 11，已讲解 |
| TWO MORE MODS：Blast Radius | 拦截危险命令、干跑测量、面板与降级、FIG D/E | 12–13，已讲解（图 D、E 嵌入） |
| TWO MORE MODS：Replay Theater | 记录 Edit/Write、配对事件、slash 命令、FIG F/G | 14，已讲解（图 F、G 嵌入） |
| FOUR HABITS WORTH KEEPING | 类型、e.props、热重载、调试日志 | 15，已讲解 |
| WHAT WILL YOU MOD | 五个起点、分享建议 | 16，已讲解 |
| Related posts | 同站其他文章列表 | 16，略过，与论证无关 |

网页教程，无 PDF、无附录；正文六个大节、Token Weather 六步、两个进阶实例与四条习惯全部走查。原文七张图（A–G）加一张内联示意图；本页嵌入图 C、D、E、F、G 与示意图，图 A、B 的处理见文末溯源块。原文是教程，没有基准、没有性能或成本数据；本页的行间公式都是把源码里的算术写成式子，手算复算的是原文示例值、测试桩与截图读数，不是原文测量。
-->

<!-- Headline evidence check
| 重点结论与出处 | 对照、结果与未报告项 | 核对位置与结果 |
| --- | --- | --- |
| Token Weather 的三个读数：18%、67%、81%，200k 窗口 | 测试桩给出 36,100 与 134,400，断言 Clear、Showers、67%、+98.3k；图 C 末帧显示 161.1k 与 +26.7k。原文没有给出前两个读数的原始 token 数。 | 第 08 章、图注与题解按显示值复算；不把 81% 乘 200k 当成原始 token 数。 |
| 60 列以上才画 sparkline 与趋势 | 满配横条按测试值约为 78–79 个字符，60 列门槛低于满配宽度；原文没有说窄于满配时如何裁切。 | 第 09 章把 60 称作代码门槛，不称其为「保证放得下」。 |
| Blast Radius：9 个文件、1.1 MB | 平均每个文件约 119–125 KB，取决于 MB 按十进制还是二进制；原文没有说明。 | 第 12 章给出两种口径的区间，不取单一值。 |
-->

# Claude｜Claude Code mods 剖析：一条事件中间件链、一份宿主托管的状态与三个实例

Claude Code 的 mod 是一个很小的 JavaScript 或 TypeScript 文件，跑在会话里面：它能看会话里发生了什么，能改变 Claude Code 的行为，也能在终端或桌面应用里画自己的界面。想试一个，并不需要先学会 API。启动 `claude`，用一句话描述想要什么，允许它打开热重载（hot reload），这一回合结束时 mod 就出现了（Token Weather 那个例子是一条出现在提示符上方的横带）。

这篇教程用约 80 行代码从空目录搭出 Token Weather：提示符上方的一条横带，实时预报上下文窗口（context window）有多满。随后它又拆了两个更大的 mod，Blast Radius 在危险命令执行前把它按住，Replay Theater 把上一回合的每一次编辑做成可以逐步翻看的 diff。三个 mod 的完整代码都在 `anthropics/claude-code-playground`。

真正撑起这三个例子的不是界面，而是一条事件链。mod 本质上是装在插件（plugin）里的钩子（hook），每个 hook 拿到事件、决定观察、改写还是回答，再用 `next(e)` 把事件交给链上的下一个插件。状态放在宿主状态（`state`）里，所以热重载不会把历史清空；界面由 `ui.render` 画出来，读数来自 `session.usage()`。把这些机制拆开，才能解释为什么 36,100 个 token 会显示成 18%，为什么 60 列才画 sparkline，以及为什么 Blast Radius 只能算安全网、不能算权限系统。

这是一篇教程，不是评测。原文没有基准、没有准确率、没有成本表，也没有说这些 mod 在多少会话里用过。本页的公式是把源码里的算术写成式子，手算复算的是原文给出的示例值、测试桩和截图里的读数；凡属本页的推断或重建，正文里都会标明。

**深读对象**为 Anthropic 开发者博客 2026 年 10 月 1 日发布的教程 [Getting started with Claude Code mods](https://claude.dev/blog/getting-started-with-claude-code-mods/)，作者 Addy Osmani。[点此打开原文 ↗](https://claude.dev/blog/getting-started-with-claude-code-mods/)

```paper-map
{"thesis":"Claude Code 的 mod 是把会话事件暴露成一条中间件链的常驻插件模块：register(on) 挂上 on(event, matcher?, hook)，next(e) 把事件交给下一个插件，宿主 state 在热重载之间保存读数，ui.render 画出终端界面。","reader":"适合用过 Claude Code、写得动一点 JavaScript 或 TypeScript 的读者；不需要事先了解 mods API，也不需要写过终端界面。","goals":["说清 mod 与 settings hook 的分工：常驻还是每事件起进程","读懂一个 hook 的三种动作，并判断哪一种会跳过链的剩余部分","用源码复算 Token Weather 的百分比、分桶、缩写与 sparkline","判断 Blast Radius 的 10 秒预算为什么没有被 0.25 秒轮询耗尽"],"outcome":"能沿着事件、状态、渲染三条线读懂约 80 行的 Token Weather，并按同一套规则写出自己的观察器、拦截器或回放面板。","outcomeSource":"全文、Token Weather 源码、Blast Radius 与 Replay Theater 两节","items":[{"number":"01","label":"形态","signal":"插件里的一个模块","text":"mod 是一个普通插件，hooks.json 只指向一个模块，模块导出 register(on, options)，在内部用 on(event, matcher?, hook) 注册钩子。","source":"How a mod works"},{"number":"02","label":"事件","signal":"一条中间件链","text":"事件从 tool.call、prompt.submit、回合起止、会话起止、slash 命令到 ui.render；next(e) 把它交给下一个插件，最底下才是 Claude Code 自己的行为。","source":"How a mod works、Hooks form a chain"},{"number":"03","label":"动作","signal":"观察、改写、回答","text":"观察是先 await next(e) 再看结果；改写是 next({...e, command})；回答是不调用 next，直接返回 deny 或自己提供服务。","source":"How a mod works 的三动作表"},{"number":"04","label":"状态","signal":"宿主托管","text":"热重载会重跑 register 与 session.start，模块变量清零；读数放进 state，并在渲染时 get，之后每次 set 都会自动重绘。","source":"Step 3"},{"number":"05","label":"实例","signal":"80 行与两个进阶","text":"Token Weather 约 80 行，读上下文占用画一条横带；Blast Radius 拦截危险 Bash；Replay Theater 把上一回合的编辑做成逐步 diff。","source":"引言、Two more mods"},{"number":"06","label":"边界","signal":"安全网，不是权限","text":"mod 与 Claude Code 同权，由发布者而不是 Anthropic 编写；Blast Radius 只读命令文本，绕过它的写法不少，硬拦截要用 permission rules。","source":"Sharing your mod、Blast Radius 末段"}]}
```

## 01 / 一个 mod 是什么：插件外壳里的常驻模块

### 已有的扩展点，再往前一步

在 mod 之前，Claude Code 已经允许改很多行为：设置（settings）、权限规则（permission rules）、slash 命令、技能（skills）和状态行（status line）。这些扩展点各有各的形状，但共同点是它们大多在某个固定位置生效：设置决定默认值，权限规则决定放行还是拒绝，slash 命令提供一个入口，技能把一段知识或流程装进会话。mod 往前多走了一步：它可以改写或替换 Claude Code 的行为，也可以自己画界面。原文的措辞是「rewrite or replace what Claude Code does, and draw custom UI」，两件事都超出了配置项的范围。

这句话容易被读成「mod 是另一个运行时」。不是。mod 仍然挂在 Claude Code 的事件上，只是它拿到事件之后能做的事情比一条配置多：它可以留在会话里，记住前几个回合；可以在事件发生时更新界面；可以回调 Claude Code，打开一个面板、跑一个进程、注册一条 slash 命令，或者注册一个模型可以调用的工具。原文把这一层概括为「hooks that ship inside plugins」，也就是说，插件是分发单位，hook 是行为单位。

### 插件外壳，一个模块

一个 mod 的目录就是一个普通插件。`.claude-plugin/plugin.json` 是标准的插件清单，写明名字、版本、描述和作者；`hooks/hooks.json` 在 `modules` 下列出模块路径。原文特意加了一句：一个 mod 恰好只有一个模块（"A mod has exactly one"）。模块导出 `register(on, options)`，在函数体里调用 `on(event, matcher?, hook)` 把钩子挂到事件上。三行结构可以压成一张图：清单说明这是什么，`hooks.json` 说明行为在哪个文件，`register` 说明这个文件接了哪些事件。

这个结构解释了一个常见的误解：mod 不是「在 Claude Code 里加一个命令」，也不是「写一个提示词模板」。它是一个会被加载、注册、常驻的模块；只要会话还在，注册过的 hook 就还在。它的生命周期是整场会话，而不是一次工具调用。

### 为什么它不是「又一个 settings」

原文专门用一段比较 settings hook：settings hook 在每个事件到来时运行一条 shell 命令，把 JSON 从标准输入送进去，再从标准输出读回来；命令退出，这次处理就结束了。mod 则是加载一次、留在会话里，所以它能保有状态、画随事件更新的界面、回调 Claude Code。这个差别不是性能上的，而是能力边界上的：一次性进程记不住上一个回合，也画不了一条每回合都变的横带。

这里有一个需要提前点明的边界。mod 的模块跑在一个自己的沙箱里，没有 DOM，也没有 Node，所有外部能力都要经过一个 API 对象（原文在源码里把它写作一个美元符号）。但「沙箱」在这里指的是 JavaScript 全局环境的隔离，不是安全能力的削减：API 对象里有 `process`、`fs`、`http`、`tool`、`command` 这些入口，Blast Radius 正是用 `process.run` 去跑 `git status` 的。到了分发一节，原文把话说得很直：mod 是在本机 Claude Code 里运行的代码，拥有 Claude Code 拥有的同等访问权限，作者是发布者而不是 Anthropic。沙箱约束的是写法，不是权限。

## 02 / 事件链：next(e) 把控制权传下去

### 一个 hook 的固定形状

所有 hook 的形状一样。原文给的例子是 `on("tool.call", { tool: "Bash" }, ...)`，回调有三个参数，函数体只有一句 `return next(e)`。原文的源码把第一个参数写作一个美元符号；本页把它称作 API 对象，方法名与原文一致。

三个参数各有分工。第一个参数是 mods API，原文列了 `ui`、`session`、`state`、`store`、`fs`、`process`、`clock`、`http`、`tool`、`command`、`model` 等入口，后面省略号表示还有别的。`e` 是这次事件的输入，按纯数据（plain data）传入；比如 `tool.call` 的 `e` 里有 `command`。`next` 是把事件交给链上其余插件的函数，调用它就等于说「我处理完了，继续」。原文的注释写得很清楚：`next` 把 `e` 交给其他插件，然后交给 Claude Code 自己的行为。

第二个参数 `matcher` 决定这个 hook 接哪些事件。`{ tool: "Bash" }` 只接 Bash 的工具调用，`{ component: "AbovePrompt" }` 只接提示符上方那条带的渲染。省略 matcher 就接该事件的全部实例，Replay Theater 的 `on("tool.call", ...)` 就是这样，然后在函数体里用 `EDIT_TOOLS.has(e.tool)` 自己筛。

### 事件覆盖哪些时刻

原文列的事件集可以按会话的时间轴排开：工具调用（`tool.call`）、提交的提示词（`prompt.submit`）、回合开始与结束（`turn.start`、`turn.complete`）、会话开始与结束（`session.start` 与对应的结束事件）、slash 命令（`command.run`），以及 `ui.render`。最后一项覆盖界面被画出来的每一块，原文的说法是「every piece of the interface as it's drawn」。这也是 mod 能画自定义界面的入口：不是往终端里打印，而是接住某一块的渲染，返回一棵元素树。

原文还有一句更宽的说法：每个 mod 都能看到会话里发生的每个事件。具体到某个 hook，`on` 的 event 与 matcher 决定它实际接哪些；两者并不矛盾，前者说的是可见性，后者说的是订阅。链上的顺序也一样：原文只说 `next(e)` 交给「下一个插件」，没有给插件之间的排序规则，也没有说多个 mod 同时注册同一个事件时谁先谁后。这是原文留下的空白，写 mod 的人不能从教程里推出一个确定的顺序。

### 链的读法

![原文「Hooks form a chain」示意图：事件 tool.call 从左侧进入 your hook，next(e) 把它交给 other plugins，再交给 Claude Code；结果沿虚线返回，图下方标出 observe、rewrite、answer 三种动作](assets/claude-code-mods-anatomy-fig03-hook-chain.png)

*原文「Hooks form a chain」示意图（页面内联 SVG，由主会话渲染为位图）。左侧是事件 `tool.call`，携带 `e = { command }`；中间是 your hook，三个参数依次是 API 对象、事件与 next；右侧是 other plugins 与 Claude Code，前者形状相同，后者真正执行工具。实线箭头是 `next(e)` 向下传，虚线箭头是结果向上返回。图下方写着三种动作：observe 是 `await next(e)` 之后看，rewrite 是 `next({ ...e, command })`，answer 是不调用 `next` 直接返回 `{ deny }`。*

这张图值得按箭头读一遍。事件从左边进入，先到写的 hook；hook 调 `next(e)`，事件继续向右，经过其他插件，最后到达 Claude Code，由它执行工具。执行结果沿虚线往回走，`next(e)` 的返回值就是那个结果。所以「观察」不是旁听，而是先让事件走完整条链，再拿到返回值；「改写」是在事件还没走完时换掉它的内容；「回答」是让事件停在自己这里，不再往右走。

三种动作的代价也不同。观察最安全，因为它不改变任何东西，只是多看一眼；改写要求写的人知道后续插件与 Claude Code 会怎样读这份数据；回答最强，它跳过了链上其余部分，也跳过了 Claude Code 原本会做的事。Blast Radius 之所以能拦住 `rm -rf`，靠的就是回答；它之所以只能算安全网，也是因为拦与不拦的判断只依据命令文本，别名、命令替换与脚本一层它都看不穿。

## 03 / 三种动作：观察、改写、回答

### 观察：先放行，再看结果

观察的写法是 `const r = await next(e); /* look */ return r`。先把事件放行，等结果回来，看一眼，再原样返回。Token Weather 的两个读数 hook 都是这个形状：`session.start` 与 `turn.complete` 都先 `await next(e)`，再调用 `takeReading`，最后把结果返回。原文特意补了一句：两个 hook 都先调用 `next(e)` 再观察，谁也不改变发生的事。

这个顺序有一个直接后果：观察发生在事情已经发生之后。想记录每一次文件编辑，可以；想在编辑发生之前阻止它，不行。Token Weather 只需要记录上下文占用，所以观察足够。它的成本也很低：多一次读数，不多一次模型调用。

### 改写：把事件换成另一份数据

改写的写法是 `return next({ ...e, command: safer })`。它把事件对象复制一份，换掉某个字段，再交给链的其余部分。原文对它的说明只有一句：改变链上其余部分看到的东西。这句话里有两个限定。第一，能改的只有事件携带的字段；`e` 里没有的东西，改写也造不出来。第二，改写发生在自己的 hook 里，后续插件看到的是新值，但已经过去的环节看不到。

教程没有给改写的完整例子，只给了这一行形态。这留下一个空白：改写之后，Claude Code 自己的行为会不会跟着变，取决于它读不读这个字段；原文没有逐一列出哪些字段可以被安全改写。写 mod 的人如果把改写当成「万能修正」，容易在某个不读该字段的环节上失效。

### 回答：不调用 next

回答的写法是直接返回 `{ deny: "…" }`，不调用 `next`。效果是这次工具调用被拒绝，拒绝的理由随返回值一起回去。原文还给了另一种用法：自己提供一条命令或一个工具，也就是把本该由 Claude Code 做的事接过来自己做。回答跳过了链上其余插件，也跳过了 Claude Code 原本的行为，所以它既能拒绝，也能接管。

这三种动作可以排成一张短表。

| 动作 | 写法与后果 |
| --- | --- |
| 观察 | `await next(e)`，看返回值，原样返回；不改变任何东西 |
| 改写 | `next({ ...e, command: safer })`；链的其余部分看到新值 |
| 回答 | 不调用 `next`，返回 `deny` 或自己的结果；跳过链的剩余部分 |

回答的权力最大，代价也最直接：拒绝的理由要由写 hook 的人自己给。Blast Radius 的拒绝信息不是一句「不行」，而是把这条命令本来会做什么写进去：`Blast Radius held this command: the user pressed Cancel. It would have: …`。理由来自干跑测量的报告，这一点第 12 章会展开。

```paper-contrast
{"title":"同一个事件，两种接法","intro":"settings hook 与 mod 都能在事件到来时插手，但它们的生命周期不同，能做的事也不同。下面的对照只覆盖原文明确写出的差别，不涉及性能。","branches":[{"name":"settings hook：每个事件起一个进程","lead":"事件到来时运行一条 shell 命令，JSON 从标准输入进、标准输出出，命令退出，这次处理结束。","scope":"适合一次性的检查、格式化与拒绝：逻辑写成脚本，输入输出都是 JSON。","judge":"看这件事能不能只靠这一次输入完成，不需要记住上一个回合。","signal":"每次事件都从头开始，进程退出后不留下状态，也画不了随事件更新的界面。","why":"隔离简单，代价是每次都要重启；跨事件的记忆与实时界面不在它的能力范围里。","source":"How a mod works：How this differs from settings hooks"},{"name":"mod：加载一次，常驻会话","lead":"模块在会话里只加载一次，注册的 hook 跟着会话活着，直到会话结束或热重载。","scope":"适合需要状态、实时界面或回调 Claude Code 的场景：读数、拦截、面板、slash 命令。","judge":"看这件事是否要记住前几个回合、是否要画界面、是否要注册命令或工具。","signal":"热重载会重跑 register 与 session.start，所以状态要放宿主状态；渲染时 get 即订阅，set 即重绘。","why":"常驻换来了状态与界面，代价是生命周期与重载规则要自己照顾：模块变量会清零，类型契约要声明。","source":"Step 3、Four habits worth keeping"}]}
```

### 这张对照表的边界

对照表只说了两件事：生命周期与能力。它没有说 mod 比 settings hook 快，也没有说 mod 能替代 settings。原文没有给任何延迟或开销数字，所以「常驻更省」只是从「不用每次起进程」推出来的方向，不是测量。反过来，mod 的常驻也不是没有成本：它要在会话里占着一个模块，热重载时要重新注册，状态写错还会丢历史。第 06 章会把这条成本讲清楚。

还有一处容易忽略：原文说 Claude Code 自己也用 mod，AGENTS.md 的支持与对话旁的 `/diff` 面板都是 mod 实现的，源码与测试在公开的 `anthropics/claude-code` 仓库的 `mods/` 下。这句话的作用不是证明 mod 一定好，而是说明这套接口不是只给外部玩的演示层：产品自己的功能也走同一条链。原文没有给这两个内置 mod 的代码行数或调用量，所以它只能算一个可信度信号，不能算证据。

## 04 / 第一条横带：AbovePrompt 与 ui.render

### 为什么先画 AbovePrompt

提示符正上方那一条，是一个叫 `AbovePrompt` 的组件。Claude Code 自己不在那里画东西，所以它是一个干净的起点：不会和已有界面抢位置，也最容易看出自己的树有没有画对。第一步只画一行字，不读任何数字。hook 接 `ui.render`，matcher 写 `{ component: "AbovePrompt" }`，在回调里返回一棵元素树：一个 `Box`，左右各留一列内边距，里面放一个加粗的黄色 `Text`，内容是 `☀ Clear skies`。

这棵树的写法值得停一下。元素不是全局变量，`ui.resolve(e)` 返回的是当前这个绘制面（surface）的构造函数。原文给的理由是：Claude Code 画的每个面支持的元素集合略有不同，所以构造函数要按面取，不能从模块顶层拿。JSX 也能用，工厂函数是 `h`。这条规则听起来琐碎，但它决定了 mod 的可移植性：同一个 mod 在终端与桌面应用里画同一棵树，靠的就是按面解析，而不是假定只有一种终端。

### 一棵树，而不是一次打印

`ui.render` 与「往终端打印一行」是两种模型。打印是一次性的输出，打完就没了；渲染是每次都返回一棵树，宿主决定怎么摆、什么时候重画。Token Weather 后面的所有变化，都建立在这个模型上：横带不是被「更新」的，而是每次渲染都根据当前状态重新生成一棵树。理解这一点，才能理解第 06 章的「读即订阅」：订阅的不是某个变量，而是这次渲染对状态的依赖。

原文没有列出各个面支持的元素差异，也没有给元素树的完整 schema。这一步只示出了 `Box` 与 `Text` 两个构造函数、`paddingX` 这样的属性，以及 `ui.resolve(e)` 的用法。更细的排版规则要去类型声明里找，这也是第 15 章第一条习惯的由来。

### 保存即重载

把插件目录挂上，启动会话：

```bash
claude --plugin-dir ./token-weather
```

`☀ Clear skies` 就会出现在提示符上方。会话保持打开，目录被监视，每次保存都会就地重载模块，不需要重启。原文说这条快速反馈回路是写 mod 有趣的主要原因，这个说法不夸张：界面就在眼前，改一行、存一次，立刻能看到。

教程还给了一条更省事的路径：不用手写六步，直接让 Claude 写。启动 `claude`，把想要的横带描述清楚，Claude 会问一次要不要为这个会话打开热重载；允许之后，回合结束时横带就出现了，之后每次改动都就地重载。这个 mod 只在这个会话里加载，目录之后会被清理；想留下它，要把目录复制出来，按第 6 步当成普通插件安装。原文特意说明，那段描述只讲「想看到什么」，不讲 API；会写的人可以改「What it should show」几行，mod 就变成自己的。

这里有一条边界：让 Claude 写并不跳过验证。第 5 步的 `claude plugin validate` 与 `claude plugin test` 仍然是检查手段；快捷方式省的是敲代码，不是省掉类型契约与测试。

## 05 / 读数：session.usage 的三个字段

### 三个字段

`session.usage()` 返回的数值与状态行（status line）用的是同一套。`context.tokens` 是上一条回复所依据的输入 token 数，`context.window` 是模型的窗口大小，`context.percent` 是前者占后者的比例，以百分比计。原文用「one over the other」来描述这个关系，没有给公式，但关系本身可以写成：

$$p = \frac{t}{W}\times 100$$

$t$ 是 `context.tokens`，$W$ 是 `context.window`，$p$ 是百分比。显示时还要取整：

$$p_{\mathrm{disp}} = \mathrm{round}(p)$$

**手算。** 取测试里的第一组数：$t = 36{,}100$，$W = 200{,}000$。先算比值，36,100 除以 200,000 等于 0.1805；乘以 100 得 18.05；四舍五入是 18。所以横带显示 `18% of context`，同时 `short(36,100)` 给出 `36.1k`，合起来是 `36.1k / 200k`。这个数落在第一桶，第 07 章会讲桶是怎么选的。

### 一次免费的调用

原文说这次调用是免费的：只有要一份 breakdown 时，它才会发一次 token 计数请求。这句话要按字面读。按字面，免费指的是这次调用不额外发计数请求；它没有说这次调用没有延迟，也没有说状态行的数字是实时到 token 的。原文没有给刷新频率或延迟数据，所以能确定的只有「不额外发计数请求」这一点。

这个设计对 mod 很关键。Token Weather 在每个回合结束时读一次，如果这次读要额外发一次请求，横带的成本就会随回合数线性增长；现在它只是一次本地读数。第 08 章会看到，读数本身不发计数请求；上下文变长带来的模型调用成本，原文没有算，也不在这个 mod 的账上。

### 只记主循环

读数挂在两个事件上：`session.start` 与 `turn.complete`。后者的回调里有一行判断：`if (!e.agentId)`，注释写着「main-loop turns only, not subagents」。也就是说，子代理的回合结束时不会新增读数。原因不难推：横带要回答的是主对话的上下文有多满，子代理有自己的一份上下文，混进来会让百分比失去意义。

边界也要说清：这行判断只决定「要不要记一条读数」，不决定 `context.tokens` 怎么算。原文没有说子代理的用量会不会计入主循环的上下文，也没有说并行子代理会不会改变 `context.window`。能确定的只有一条：读数只在主循环的回合结束时增加。

## 06 / 热重载：模块变量为什么会丢

### 一次热重载发生了什么

最自然的写法是把历史放在模块顶层：`let readings = []`。原文说这看起来是显然的选择，但热重载是一次全新的加载：`register` 再跑一遍，`session.start` 再触发一次，模块变量从头开始。也就是说，改一次代码，之前攒的读数就没了。重载之后横带只剩刚记下的一条，sparkline 只剩一格，趋势项消失；这不是上下文变空，而是历史被清空。

这个现象不是 bug，是热重载的定义决定的。模块被重新求值，顶层的 `let` 自然回到初值；宿主没有义务替模块保住变量。要跨重载保住历史，必须把状态放到模块外面。

### 状态放进宿主

做法是给状态一个带插件名与键名的句柄：

```javascript
const readings = { plugin: "token-weather", key: "readings" };
```

读写都走 `state.get(readings)` 与 `state.set(readings, value)`。原文说，宿主状态（命名空间 `state`）保存命名值，生命周期是整个会话，能跨重载存活。历史的截断在写入时完成：每次追加一条，再用 `slice(-HISTORY)` 只留最后 12 条。设第 $n$ 次写入后有 $k_n$ 条：

$$k_n = \min(n,\,12)$$

被丢掉的条数是：

$$d_n = \max(0,\,n-12)$$

**手算。** 会话开始记 1 条，之后每个主循环回合记 1 条。第 $T$ 个回合结束时，一共写入 $1+T$ 条（这里不考虑热重载额外触发的会话开始读数）。$T = 11$ 时正好 12 条，一条不丢；$T = 12$ 时写入 13 条，丢掉最早的那条，也就是会话开始的那条，剩下 12 条正好是 12 个回合。$T = 20$ 时写入 21 条，丢掉 9 条，保留的是第 10 到第 21 条，对应第 9 到第 20 个回合。所以「最近 12 个回合」这个说法在第 12 个回合之后才严格成立；在那之前，横带里还混着一条会话开始的读数。

### 类型契约与订阅重绘

状态不是随便写的。每个状态值要在插件的类型契约里声明，也就是一个小的 `.d.ts` 文件，清单用 `types` 字段指过去。Token Weather 的声明是 `TokenWeatherReading` 与 `interface PluginState` 里的 `"token-weather": { readings: ... }`。原文给了一个具体的报错：如果跳过这一步，`claude plugin validate` 会停下，并指出 `token-weather.readings is not declared: the manifest's types contract must name it in interface PluginState { … }`。这句话既是错误信息，也是修法。

重绘则是免费的。在渲染 hook 里做一次 `state.get`，这次绘制就订阅了那个状态；之后每次 `state.set` 都会重画横带。原文特意说，永远不需要调用 `ui.invalidate`。这条规则把「状态变化」与「界面更新」接在了一起：写的人只管改状态，不用手动通知界面。

边界：原文没有说宿主状态的大小上限，也没有说会话结束后这些值去哪里。它只说生命周期是整个会话、能跨重载；更长的持久化不在这一节的范围里。

## 07 / 把预报写成一行：分桶、short 与 sparkline

### 分桶：第一个满足条件的桶

`FORECAST` 是一个长度为 5 的数组，每项有 `upTo`、`icon`、`word`、`color`，阈值依次是 25、50、75、90 与 `Infinity`。选桶的写法是 `FORECAST.find((b) => now.percent < b.upTo)`：从头找第一个满足「百分比小于上界」的桶。写成式子，设阈值为 $u_1,\dots,u_5$：

$$b(p) = \min\{\,j : p < u_j\,\}$$

严格小于这个细节决定边界归谁。$p = 25$ 时，$25 < 25$ 不成立，落到 $u_2 = 50$ 的 Cloudy；$p = 75$ 落到 Storm；$p = 90$ 落到 `Infinity` 的 Compact soon。这与原文表格的写法一致：`under 25%` 是 Clear，`25–49%` 是 Cloudy，`75–89%` 是 Storm，`90% and up` 是 Compact soon。

**手算。** 把阈值换算成 token。窗口 $W = 200{,}000$，第 $j$ 个阈值对应的 token 数是：

$$T_j = \frac{u_j}{100}\,W$$

四个有限阈值分别是 50,000、100,000、150,000、180,000。第三个读数显示 161.1k，也就是 161,100 个 token，落在 150,000 与 180,000 之间，所以是 Storm；离 90% 还有 18,900 个 token，也就是 9.45 个百分点。五个桶按 token 计的宽度是 50k、50k、50k、30k、20k；最后一桶从 180k 起向上开口，在 200k 窗口里只剩 20k。原文的表格把这五桶写成占用率区间与预报的对照。

| 占用率 | 预报 |
| --- | --- |
| under 25% | ☀ Clear |
| 25–49% | ☁ Cloudy |
| 50–74% | ☂ Showers |
| 75–89% | ☇ Storm |
| 90% and up | ↯ Compact soon |

### short：三段与一个小边界

`short(n)` 的规则很短：不小于 1,000,000 时按百万（M），不小于 1,000 时按千（k），否则原样输出。前两段都保留一位小数，写法是先 `toFixed(1)` 再做一元加号，所以末尾的 `.0` 会被去掉。千段的取整可以写成：

$$r(n) = \frac{1}{10}\lfloor n/100 + 0.5 \rfloor$$

$$f(n) = r(n)\,k,\quad 10^{3} \le n < 10^{6}$$

**手算。** 36,100 除以 100 是 361，加 0.5 取整还是 361，除以 10 得 36.1，显示 `36.1k`。134,400 是 134.4，显示 `134.4k`。200,000 是 200，一元加号把 `200.0` 变成 200，显示 `200k`。1,000,000 走百万段，`1.0` 被一元加号变成 1，显示 `1M`，不是 `1.0M`。这里有一个代码边界：判断单位用的是原始 $n$，不是四舍五入后的值，所以 999,999 仍在千段，取整后是 `1000.0`，一元加号留下 1000，最终显示 `1000k`；999,950 也是同一段里的值。原文没有提这个边界，这是本页读源码得到的，不是原文的说法。

### sparkline：相对最大值，不相对窗口

`BARS` 是 8 个块字符 `▁▂▃▄▅▆▇█`。`sparkline` 先取历史里的最大值，至少为 1，再把每条读数映射到 8 级中的一级：

$$r_{\max} = \max(r_1,\dots,r_k,\,1)$$

$$i_j = \lfloor (r_j/r_{\max})\cdot 7 \rfloor$$

**手算。** 用图 C 末帧的三个读数（161,100 是末帧读数；36,100 与 134,400 出自测试桩，前两帧的显示值按末帧口径反推），最大值是 161,100。36,100 除以 161,100 约 0.2241，乘 7 得 1.57，取下整是 1，对应 `▂`；134,400 约 0.8343，乘 7 得 5.84，取下整是 5，对应 `▆`；161,100 是 7，对应 `█`。三级分别是 1、5、7，所以三个读数看上去高度差很大，其实前两个只占最大值的 22% 与 83%。

这里有一个容易误读的地方：sparkline 的纵轴是保留窗口内的最大值，不是 `context.window`。同样 36,100 个 token，如果历史里出现过 200,000，它只到 1 级；如果历史最大就是 36,100，它会顶到 7 级。图上的高低说明的是「相对最近几次」，不是「相对窗口上限」。原文没有解释这一点，它只给了 `Math.max(...history.map(...), 1)` 这行代码。

## 08 / 复算三个读数：18%、67%、81% 是怎么来的

### 第一个读数：36,100 显示 18%

测试桩把 `tokens` 设为 36,100，窗口设为 200,000。按第 05 章的式子，36,100 除以 200,000 等于 0.1805，乘 100 得 18.05，四舍五入是 18。18 小于 25，桶是 Clear。`short(36,100)` 是 `36.1k`，`short(200,000)` 是 `200k`，所以横带是 `☀ Clear  18% of context  36.1k / 200k`。sparkline 只有一条读数时，最大值就是它自己，索引是 7，画一个满格 `█`；趋势项因为 `history.length > 1` 不成立而不画。

**手算。** 这一组数还验证了测试里的捷径：`Math.round(tokens / 2_000)`。36,100 除以 2,000 是 18.05，取整 18，与先除 200,000 再乘 100 完全一样。这不是巧合，因为 200,000 除以 2,000 正好是 100：

$$\frac{t}{2000} = \frac{t}{200{,}000}\times 100$$

捷径只在 200k 窗口下成立。换成 1M 窗口，同样的写法会算出真实百分比的五倍；测试里能用，是因为它固定了 200,000。

### 第二个读数：134,400 显示 67%

第二组把 `tokens` 改成 134,400。134,400 除以 200,000 等于 0.672，乘 100 得 67.2，四舍五入是 67。67 不小于 50、小于 75，桶是 Showers。`short(134,400)` 是 `134.4k`，显示 `134.4k / 200k`。趋势项取最后两条之差：

$$\Delta = r_k - r_{k-1}$$

**手算。** 134,400 减 36,100 等于 98,300；`short(98,300)` 是 `98.3k`；差为正，所以显示 `▲ +98.3k last turn`。这正是测试断言的四个值：Clear、Showers、`67% of context`、`▲ +98.3k last turn`。四个断言分别对应桶、桶、百分比与趋势，没有一条断言原始 token 数；它断言的是折算后的显示。

### 第三个读数：161.1k 显示 81%

图 C 是三个回合的完整会话，图注写的是 18%、67%、81%。前两个读数与测试对得上，第三个只在截图里。末帧的横带是 `☇ Storm  81% of context  161.1k / 200k  last turns …  ▲ +26.7k last turn`。这里有一个容易犯的错：把 81% 乘 200,000 得 162,000，然后说第三个读数是 162,000。截图显示的是 161.1k，不是 162k。原因在取整：161,100 除以 200,000 等于 0.8055，乘 100 得 80.55，四舍五入才是 81。百分比是显示值，token 数也是显示值，两个都经过了一次舍入，不能拿百分比反推出精确的 token 数。

![Token Weather 在真实会话里的末帧：提示符上方的横带显示 Storm、81% of context、161.1k / 200k，右侧是最近回合的 sparkline 与 ▲ +26.7k last turn](assets/claude-code-mods-anatomy-fig04-session.png)

*原文图 C（视频静帧）。画面是三个回合会话的末帧，最后一条提示是读取 `isobar.py` 的每一行并列出最后三个函数名；提示符上方的横带显示 `☇ Storm`、`81% of context`、`161.1k / 200k`、`last turns` 与一段 sparkline，末尾是 `▲ +26.7k last turn`。图注写的是三个回合分别为 18%、67%、81%，窗口 200k。*

**手算。** 161,100 减 134,400 等于 26,700，`short` 给出 `26.7k`，与末帧的 `▲ +26.7k` 一致；161,100 除以 200,000 是 80.55%，四舍五入 81%，与末帧一致。若按 162,000 算，差值会是 27,600，显示 `27.6k`，与截图对不上。三个读数连起来是一条完整的链：36,100 → 134,400 → 161,100，差值 98,300 与 26,700，百分比 18%、67%、81%，桶 Clear、Showers、Storm。除了 161.1k 与 26.7k 两个截图读数，其余都能在测试与图注里找到。

## 09 / 一行有多宽：60 列门槛与它的边界

### 60 列门槛

`band()` 里有一段条件：只有 `columns >= 60` 时，才加 ` last turns ` 标签、sparkline 和趋势项。`columns` 不是终端的宽度，而是 `e.props.bodyColumns`，也就是这条横带实际可用的宽度。原文特意说明，当旁边停靠了一个面板时，`bodyColumns` 会比终端窄，所以尺寸要按它算，不能按终端宽度算。这条提醒很实际：终端 120 列不代表横带也有 120 列。

把这条规则写成不等式，设第 $i$ 段的宽度为 $w_i$，横带可用宽度为 $C$：

$$\sum_i w_i \le C$$

代码只控制「加不加后三段」，没有控制每一段自身的宽度。这就留下一个问题：门槛是 60，满配的一行到底有多宽。

### 一行到底多宽

按测试值逐段数。图标与词是 `☀ Clear`，7 个字符；百分比段是 ` 18% of context`，15 个；token 段是 ` 36.1k / 200k`，13 个；` last turns ` 是 12 个；sparkline 是 12 个块字符；趋势段是 ` ▲ +98.3k last turn`，19 个。相加是 78。换成第三个读数的 ` 161.1k / 200k`，token 段多一个字符，总数是 79。

**手算。** 78 与 79 都大于 60。代码在 60 列时就会把后三段加进来，而满配内容按字符数算需要 78 到 79 列，再加 `paddingX: 1` 左右各一列，约 80 到 81 列。也就是说，60 到 77 列之间，横带的内容一定比可用宽度长；算上左右各一列内边距，边界推到 80 列左右。原文没有说宿主这时是裁切、换行还是让内容溢出。它只说「Size the tree to it」，而代码里的尺寸控制只有那一个 60 的门槛。这个落差是本页按源码与测试值算出来的，不是原文的测量，也不能据此断定实际显示一定会截断。

这个计算还解释了为什么门槛取 60 而不是 80：60 更像是一个保守的「够宽到值得画图」的判断，不是「放得下全部内容」的保证。真正的保证要靠宿主对超宽内容的处理，而那一层原文没有展开。

### 降级：让位与单宽符号

横带还有两种降级。第一种是 `hasSurvey`：当有调查问卷要占用这条带时，hook 直接 `return next(e)`，把带子还给 Claude Code 与其他 mod。原文的说法是「Pass when you have nothing to draw」，没有东西要画时就交回去。第二种是符号的选择：`☀ ☁ ☂ ☇ ↯` 都是单宽字符，在任何终端字体里都对齐；用 emoji 的话，不同字体的宽度不一样，一条横带会在某些终端里错位。

这两条都是排版决策，不是功能决策，但它们决定了 mod 在别人的终端里是否还像一条横带。原文没有给不同字体的实测宽度，只给了「single-width symbols, not emoji」这条经验。第 09 章的计算也说明，宽度这件事在这篇文章里只有零散的经验，没有系统测量。

## 10 / 测试：桩、两个读数与四条断言

### 测试怎么接进来

`claude plugin test` 跑插件的 `*.test.ts`，而且是对着真实的 Claude Code 运行时跑。测试里用 `on` 注册的 hook 排在 mod 之后，并且会桩掉（stub）Claude Code 本来会回答的东西，所以测试可以精确控制 `session.usage()` 返回什么。这个顺序很关键：mod 的 hook 先跑，测试的桩后跑，于是桩的返回值就是 mod 看到的值。

测试文件里先设 `let tokens = 36_100`，再注册一个 `session.usage` 的桩，返回 `context: { tokens, window: 200_000, percent: Math.round(tokens / 2_000) }`。然后 `session.start` 启动会话，`ui.mount` 挂上 `AbovePrompt`，`bodyColumns` 给 120。挂载之后断言能找到文本 `/Clear/`；把 `tokens` 改成 `134_400`，触发 `turn.complete`，再断言 `/Showers/`、`/67% of context/`、`/▲ \+98\.3k last turn/`。最后卸载。

### 两个读数与四条断言

四条断言分别对应四件事：桶的词、桶的词、百分比、趋势。第一条与第二条都是桶，第一条是 Clear，第二条是 Showers；第三条是 `67% of context`；第四条是 `▲ +98.3k last turn`。没有一条断言原始 token 数，也没有一条断言 `36.1k / 200k` 这段。测试检查的是「桶有没有换、百分比有没有对、趋势有没有算对」，不是整条横带的每一个字符。

**手算。** 把测试的两组数代进第 05 与第 08 章的式子：36,100 对应 18.05% 与 Clear；134,400 对应 67.2% 与 Showers；差值 98,300 对应 `98.3k`。四条断言都能由这两组数推出来。测试里的 `Math.round(tokens / 2_000)` 之所以能替代真实的百分比，是因为窗口固定为 200,000，除以 2,000 等于除以 200,000 再乘 100；换一个窗口，这个桩就会给出错误的百分比。

### validate 读出了什么

`claude plugin validate` 读清单与模块源码，报告模块挂了哪些 hook、调用了哪些 API。原文给的输出有六行（不含命令行）：类型声明声明了状态 `token-weather.readings`；模块挂了 `session.start`、`turn.complete`、`ui.render{component=AbovePrompt}` 三个 hook；调用了 `session.usage`（经 `takeReading`）、`state.get`、`state.set`（经 `takeReading`）、`ui.resolve` 四个入口；状态写入是 `token-weather.readings`；状态读取也是 `token-weather.readings`；最后一行是 `Validation passed`。

**手算。** 三个 hook、四个调用、一个状态键的读与写，合起来正好对应第 05 与第 06 章讲的三件事：读数、状态、渲染。validate 不能证明逻辑对，它证明的是「清单、类型契约与源码里的调用能对上」。真正的行为验证在测试里。

### 测试没覆盖什么

测试挂了 `AbovePrompt`，给了 120 列，桩掉了 usage，断言了四条文本。它没有覆盖：60 列以下的降级、60 到 79 列之间满配内容放不放得下、真实 `session.usage()` 的返回值、子代理回合被排除的那条分支、热重载之后宿主状态是否真的保住了历史、以及 `hasSurvey` 为真时的让位。原文说测试「也检查了第 3 步的重绘行为」，但给出的断言里没有直接检查重绘，只检查了 `turn.complete` 之后文本变了；这可以算重绘的间接证据，不是对订阅机制的单独测试。

## 11 / 分发：三条命令与信任模型

### marketplace 就是一个文件夹

mod 是插件，分发方式与插件一样。把 mod 放进一个 GitHub 仓库，仓库里放一个 marketplace 文件，这个仓库就成了 marketplace。文件可以简单到一个 `.claude-plugin/marketplace.json`：名字、所有者、插件列表，每项有名字与相对路径。本地试装是两条命令：`claude plugin marketplace add ./my-mods` 与 `claude plugin install token-weather@my-mods --scope user`。第二条带 `--scope user`；原文没有解释这个参数的作用范围。

原文没有给 marketplace 的完整 schema，也没有说版本冲突怎么处理。它只说了这个文件的最小形态，以及「仓库即市场」这个模型。更新也简单：往仓库推一次，安装的人就能拿到新版本。

### 三条安装命令

在 Claude Code 里安装，是三条命令：`/plugin marketplace add your-org/my-mods`、`/plugin install token-weather@my-mods`、`/reload-plugins`。mod 在 reload 之后启动；如果没出现，重启 Claude Code。原文没有说 reload 与重启的差别在哪，也没有说失败时会不会有日志。能确定的是三步：加市场、装插件、重载。

三条命令里，第一条建立来源，第二条把插件装进当前环境，第三条让已加载的会话看到它。少任何一条都不行：没有第一条就不知道从哪里装，没有第二条就没有装，没有第三条当前会话里不会出现。这个「三」不是随手写的数字，而是三个不同作用域的动作。

### 同权与信任

原文在这一节把安全模型说得很清楚：mod 是在本机 Claude Code 里运行的代码，拥有 Claude Code 拥有的同等访问权限，作者是发布者而不是 Anthropic。所以安装 mod 要像安装一个软件包：先读仓库，只从信任的人那里装；在运行命令之前，什么都不会被装上。

这句话与第 01 章的沙箱并不矛盾。沙箱去掉的是 DOM 与 Node 的全局环境，API 对象仍然提供 `process`、`fs`、`http`、`tool`、`command` 这些入口；Blast Radius 能跑 `git status`，就是 `process.run` 的作用。换句话说，沙箱约束的是写法，不是能力。一个恶意的 mod 不需要 DOM，也能读写文件、跑进程。

原文还提到 Claude 目录接受包含 mod 的插件，可以在 `claude.ai/directory/manage` 提交，让别人不用链接也能找到。这是分发渠道，不是安全审查；原文没有说目录会不会审代码。把这两件事分开，才不会把「在目录里」误当成「已审计」。

## 12 / Blast Radius：把「回答」用在危险命令上

### 拦截点

Blast Radius 盯的是 Bash 工具调用，触发命令包括 `rm -rf`、`git reset --hard`、`git clean`、强制推送（force push）和数据库迁移（database migration）。命中之后，它不立刻放行，而是先算出这条命令会碰到什么，再打开一个面板，给出 Proceed 与 Cancel 两个选择。按 2，Claude 收到一条带理由的拒绝；按 1，命令按原样执行。它用了三个 hook：`tool.call` 上的 Bash 匹配，以及 `ui.render` 上的 `Pane` 与 `AbovePrompt` 两个面。

核心是第 03 章的「回答」：命中危险命令时，hook 不调用 `next(e)`，而是等用户决定；决定是 proceed 才 `return next(e)`，否则返回 `{ deny: ... }`，理由里带上干跑报告。这个结构决定了它的能力上限：在回答之前，它只读了命令文本与干跑结果，没有读命令真正会执行什么。

### 用工具自己的命令做干跑

报告不是自己解析命令算出来的，而是调用工具自己的干跑命令：`git status --porcelain`、`git clean -n`、`git log HEAD..origin/main`、`showmigrations`。参数以 argv 数组传入，所以路径里的内容不会被当成 shell 代码执行。这一点是安全设计：如果拼接字符串再交给 shell，一个带分号的文件名就可能变成第二条命令。

图 E 是 120 列下的一个例子：命令是 `git reset --hard`，报告写着会丢弃 2 个文件里未提交的改动，列出 `A NOTES.md` 与 `M src/math.js`，并给出 `2 files changed, 2 insertions(+), 1 deletion(-)`。`A` 与 `M` 是 `git status --porcelain` 的状态码：一个新增，一个修改。面板底部是 `1: Proceed  2: Cancel` 与 `Claude is waiting on your answer`。

![Blast Radius 在 120 列终端里的报告：git reset --hard 会丢弃 2 个文件的未提交改动，列出 A NOTES.md 与 M src/math.js，底部是 Proceed 与 Cancel](assets/claude-code-mods-anatomy-fig06-band-120.png)

*原文图 E。窗口标题写着 `Blast Radius: git reset --hard, 120 columns (band)`。提示符上方的黄色边框里，Command 是 `git reset --hard`，Would 是 `discard uncommitted changes in 2 files`；下面列出 `A NOTES.md` 与 `M src/math.js`，并注明 `2 files changed, 2 insertions(+), 1 deletion(-). Uncommitted changes can't be recovered.`。底部是 `1: Proceed  2: Cancel` 与 `Claude is waiting on your answer`。*

### 面板与降级

面板用 `ui.open` 打开，带 id、标题与焦点。终端在够宽的时候会把面板停在对话旁边；如果 `ui.open` 返回 `isPlaced: false`，说明没有位置，同一份报告就画到提示符上方，代码里记作 `held.where = "band"`。图 D 是面板形态：命令 `rm -rf build`，Would 一栏写着 `delete 9 files (1.1 MB)`，下面列出 9 个文件，底部是 `1: Proceed  2: Cancel`，Cancel 被高亮，右下角写着 `Claude is waiting on your answer`。

![Blast Radius 拦截 rm -rf build：黄色边框的面板列出将删除的 9 个文件与 1.1 MB，底部是 Proceed 与 Cancel](assets/claude-code-mods-anatomy-fig05-blast-radius.png)

*原文图 D（视频静帧）。面板标题是 `Blast Radius · rm -rf`；Command 是 `rm -rf build`；Would 是 `delete 9 files (1.1 MB)`；下面按序列出 `build/assets/logo.png`、`build/index.html`、`build/js/chunk-5.js`、`chunk-2`、`chunk-3`、`app.js.map`、`chunk-6`、`chunk-1`、`chunk-4` 共 9 个文件；Paths 一行写 `build`；底部是 `1: Proceed  2: Cancel` 与 `Claude is waiting on your answer`。*

**手算。** 9 个文件与 1.1 MB 能算出一个平均值，但单位要先说清。若 1.1 MB 按十进制是 1,100,000 字节，除以 9 得 122,222 字节，约 119.4 KiB；若按二进制是 1.1 MiB，即 1,153,434 字节，除以 9 得 128,159 字节，约 125.2 KiB。两种口径给出 119 到 125 KB 的区间，原文没有说它用哪一种，所以只能给区间，不能给单一值。9 个文件本身可以数：6 个 `chunk-*.js`、1 个 `app.js.map`、1 个 `index.html`、1 个 `logo.png`，正好 9 个。

### 它拦住什么、漏掉什么

原文对边界的写法很直接：这是一张安全网，不是权限系统。它读的是命令文本，所以 shell 的命令替换写法、别名、以及脚本里调用 `rm` 的写法都能绕过去。要硬拦截，应当用 permission rules。这个区分很重要：Blast Radius 的价值在于「让人在删之前看一眼」，不在于「保证删不掉」。把安全网当成权限系统，就会在真正的对抗场景里失守。

## 13 / 10 秒与 0.25 秒：等待为什么不算时间

### 10 秒是自有时间

hook 每次派发有 10 秒的自有时间（own time）。原文紧接着补了一句：在 API 对象的方法调用里等待的时间不算。这两句话合起来，定义了一个不同于墙钟时间的预算：写代码、解析、同步计算算自有时间；等一个进程、等一个网络调用、等用户点按钮，不算。Blast Radius 正是靠这条规则把「等用户决定」放进了 API 对象的方法调用里。

如果只看 10 秒这个数，很容易推出一个错误的结论：每 0.25 秒轮询一次，最多只能轮询 40 次：

$$N = \frac{10}{0.25} = 40$$

**手算。** 40 这个数只有在「等待也计入自有时间」时才成立。原文说的是等待不计，所以 40 不是上限。用户如果花 60 秒做决定，循环要跑 240 次；30 秒是 120 次；5 秒是 20 次。

**手算。** 以 60 秒为例，60 除以 0.25 等于 240，每次 `process.run(["sleep", "0.25"])` 启动一个短进程。原文没有给每次进程启动的开销，也没有说 240 次轮询对系统有多大影响；能确定的是，这个设计把「等待」换成了「一串很短的进程」，从而绕开了 10 秒的自有预算。

### 轮询与中止

循环的条件是 `held.decision === null && !next.signal.aborted`。按钮的 `onPress` 把 `decision` 设成 proceed 或 cancel；用户按 Esc 时 `next.signal` 中止，循环退出。按钮本身支持三种按法：点击、Tab 加 Enter、直接按数字。原文说 `Button({ label: "Proceed", hotkey: "1", onPress })` 三种都行，这就是图 D 与图 E 底部 `1: Proceed  2: Cancel` 的来历。

这里有一个原文没有交代的情况：如果用户既不按按钮也不按 Esc，循环会继续轮询。按字面，等待不计入自有时间；但循环本身的检查是否累积到 10 秒、会话结束时 `next.signal` 会不会中止、面板被关闭算不算中止，原文都没有说。能确定的只有两个出口：按钮设了决定，或者 signal 中止。

### 这个设计的代价

把等待放进 API 对象的方法调用，换来的是「想等多久就等多久」，代价是轮询本身。每 0.25 秒一次进程启动，在 60 秒的等待里是 240 次；如果同时有几个 Blast Radius 在等，进程数会叠加。原文没有测这个开销，也没有给替代方案（比如事件驱动的等待）。所以这一节能说的是机制，不是效率：10 秒的预算没有限制住等待，是因为等待被移出了预算的计量范围。

## 14 / Replay Theater：配对事件与真 diff

### 记录：每次 Edit 与 Write

Replay Theater 在回合进行时记录每一次 `Edit` 与 `Write` 调用：文件、改之前的文本、改之后的文本。回合结束时，提示符上方出现一条提示；按 `r` 或者输入 `/replay`，一个面板就会把这次回合的编辑逐条走一遍，每条是一份 diff，顶部有编号的步骤条，底部是 Prev、Next、Close 三个按钮。原文特意说明：它从不阻止也不改变一次编辑，它只是观察。代码里的 `return next(e)` 后面跟着注释「the edit runs untouched」，说的就是这件事。

记录发生在 `tool.call` 上，用 `EDIT_TOOLS.has(e.tool)` 筛出编辑类工具，再用 `stepsFor` 把旧文本与新文本变成 diff。这里有一个实现上的关键：对 `Write` 来说，`fs.read` 要在写入落地之前读到旧内容，diff 才是真的。原文把这条列为「Reading files」要点，没有说读不到旧文件时怎么办，也没有说二进制文件或超大文件会不会被跳过。

### 配对：一个回合一次回放

记录本身是散的，需要配对才有「一次回放」。`turn.start` 在主循环开始时把 `state.pending` 清空；`turn.complete` 在主循环结束时，如果 `pending` 非空，就把它赋给 `state.replay`。两个判断都带 `!e.agentId`，所以子代理的回合不会混进这次回放。原文的注释写得很清楚：「one replay per turn」。

这个配对解决了一个边界问题：一个回合里可能有很多次编辑，用户想看的不是「第 37 次编辑」，而是「这个回合改了什么」。把 `turn.start` 与 `turn.complete` 当作括号，编辑就被归到同一个回合里；`agentId` 再把子代理的编辑挡在外面。原文没有说一个回合里编辑数量有没有上限，也没有说 `state.pending` 会不会在长回合里变得很大。

### 真 diff 与布局

回放面板的布局由绘制面决定，不由 mod 决定。全屏时面板停靠在右侧；80 列时它内联画在提示符上方；两种情况下 mod 画的是同一棵树。原文把这条概括为「Placement is the surface's job」，这与第 09 章 `bodyColumns` 的思路是同一条：尺寸与位置由宿主给，mod 只负责内容。

图 F 是面板形态：一条 5 处编辑、跨 3 个文件的重命名之后，提示出现，面板显示 `step 1 of 5`，文件是 `greet.js`，`Edit +1 -1`，diff 把 `export function greet(name) {` 换成 `export function welcome(name) {`，底部是 Prev、Next、Close。图 G 是 80 列的内联形态：`step 2 of 5`，上面的会话记录里能看到 `main.js` 与 `README.md` 的更新块，面板里是同一条重命名的第二处 diff。

![Replay Theater 的面板：5 处编辑、3 个文件的重命名之后，step 1 of 5 显示 greet.js 的 +1 -1 diff，底部是 Prev、Next、Close](assets/claude-code-mods-anatomy-fig07-replay.png)

*原文图 F（视频静帧）。面板标题是 `Replay Theater`，右上角 `step 1 of 5`，步骤条 1 到 5，当前是 1；文件 `greet.js`，`Edit +1 -1`；diff 两行，红色 `- export function greet(name) {`，绿色 `+ export function welcome(name) {`；底部三个按钮 `[ ◀ Prev ]`、`[ Next ▶ ]`、`[ Close ]`。*

![Replay Theater 在 80 列终端里的内联形态：step 2 of 5，提示符上方是 greet.js 的第二处 diff](assets/claude-code-mods-anatomy-fig08-inline-80.png)

*原文图 G。窗口标题是 `Replay Theater — inline at 80 columns, step 2 of 5`。上半部分是会话记录：`main.js` 与 `README.md` 各有一处「Added 1 line, removed 1 line」的更新，最后一行总结「Renamed greet to welcome in all three files (greet.js, main.js, README.md), keeping greetAll unchanged.」；下半部分是提示符上方的面板，`step 2 of 5`，`greet.js`，`Edit +1 -1`，diff 把 `return names.map((n) => greet(n));` 换成 `welcome(n)`。*

**手算。** 图注说 5 处编辑跨 3 个文件，平均每个文件 1.67 处：

$$\bar{e} = \frac{5}{3} \approx 1.67$$

按图 G 可见的更新块分：`greet.js` 两处（函数定义与 `return names.map` 那一行），`main.js` 两处（`import` 一行与 `console.log` 一行），`README.md` 一处，加起来正好 5。图 G 最上面的那个更新块没有露出文件名标题，但从 `import { greet, greetAll } from "./greet.js"` 与随后的 `console.log` 可以判断它属于 `main.js`；这是本页读截图的判断，原文没有逐条列出五个编辑分别落在哪个文件。

### 命令与观察的边界

回放还演示了怎么注册一条 slash 命令：`session.start` 里调用 `command.register({ name: "replay", ... })`，然后在 `command.run` 的 matcher 里接住它，返回 `Replaying` 或 `No edits`。这条命令不改变任何编辑，只打开面板。原文没有说命令名冲突时怎么办，也没有说 `command.register` 的完整参数。

到这里，三个 mod 的分工清楚了：Token Weather 只观察与绘制，Blast Radius 用回答拦截，Replay Theater 观察、配对、回放。三者都没有用「改写」去改事件内容：Token Weather 只读，Replay Theater 只观察与回放，Blast Radius 则拒绝调用并把理由返回给 Claude，于是模型拿到一次拒绝。它们改的是事件的处理方式与界面的呈现，而不是模型本身。

## 15 / 四条习惯：类型、props、状态与日志

### 用 Claude Code 写的类型

每次加载 mod，Claude Code 都会把类型声明写进插件的 `.claude-plugin/types/` 目录，编辑器与 `tsc -p` 不需要额外配置就能用。原文说这些声明是每个事件、API 对象上每个方法、每个元素属性的参考。这条习惯的价值在于：mod 的 API 面很大，靠记忆写容易错；类型声明是随版本生成的，比教程更接近当前实现。

### 从 e.props 读属性

组件的属性在 `e.props` 里，不在 `e` 本身。`hasSurvey`、`bodyColumns` 都在那里；`e` 的顶层只有 `e.component`、`e.surface`、`e.requestId` 与 `e.viewport`。这条规则很容易踩：把 `e.props.bodyColumns` 误写成 `e.bodyColumns`，拿到的就是 `undefined`，横带会按错误的宽度排版。

### 为热重载做准备

每次保存都会重跑 `register` 与 `session.start`，所以数据要放宿主状态，不能放模块变量。这条习惯第 06 章已经展开：模块变量在重载时清零，宿主状态不会。原文把它列为四条之一，说明这不是边角情况，而是写 mod 的常态。

### 画不出来时读日志

如果一棵树没有画出来，运行 `claude --debug`，找一行说某个 hook 返回的树没有通过校验（"a hook returned a tree that does not validate"）。原文给的是这句搜索串，不是错误码。这条习惯的顺序也值得注意：先看日志，再猜代码；渲染失败往往不是逻辑错，而是树的结构或属性不合契约。

四条习惯没有排序，也没有哪条更重要。它们分别对应四个层面：类型、属性、生命周期、调试。把这四条记住，再回看 Token Weather 的代码，会发现它每一段都在遵守其中一条或几条。

## 16 / 边界：这是安全网，不是权限系统

### 三个 mod 各自回答一个问题

原文在结尾把三个 mod 的起点各压成一句问句：上下文有多满？这条命令要删什么？Claude 刚刚改了什么？三个问题对应三种能力：读数与绘制、拦截与回答、记录与回放。这个概括比「三个示例」更有用，因为它说明了 mod 的适用面：当一个需求可以被写成「在某类事件上做一次判断或画一次界面」，它就适合用 mod；当需求是「永久禁止某类操作」，它就不适合。

### 原文没给什么

这篇教程没有基准、没有准确率、没有成本表、没有延迟数据，也没有说这些 mod 在多少会话或多少台机器上用过。它给的数字都是示例值与测试桩：36,100、134,400、98,300、9 个文件、1.1 MB、5 处编辑、3 个文件、10 秒、0.25 秒。图 C 末帧的 161.1k 与 26.7k 是截图读数，不是正文数字。原文也没有说 1.1 MB 是按十进制还是二进制，没有说 60 到 79 列时横带怎么裁切，没有说宿主状态的大小上限，没有说多个插件注册同一事件时的顺序，没有说 `validate` 输出的每一行是不是逐字来自工具。把这些空白列出来，比替它补一个数字更有用。

### 什么时候该用别的

原文列出的扩展点是 permission rules、settings、slash 命令、skills 与状态行，并说硬拦截用 permission rules。往下这层分工——长期配置归 settings、知识与流程归 skills、固定入口归 slash 命令——是本页的归纳；mod 的位置在它们之外：它适合需要状态、实时界面或回调 Claude Code 的场合。原文没有说 mod 可以替代这些扩展点，它说的是 mod 走得更远（"Mods go further"）。这句话的方向是扩展，不是替代。

还有一个信任边界必须重复：mod 与 Claude Code 同权，作者是发布者。安装前读仓库，只从信任的人那里装；在运行命令之前什么都不会装上。Blast Radius 这种安全网也要按同样的标准审：它只读命令文本，shell 的命令替换写法、别名与脚本都能绕过；它能降低误删的概率，不能保证删不掉。

### 适合谁读

这篇教程适合已经用过 Claude Code、写得动一点 JavaScript 或 TypeScript 的人。它不需要事先懂 mods API，因为六步是从空目录开始的；它需要读者愿意读代码，因为真正的机制都在源码里，散文只负责把箭头讲清楚。读完能带走的是三条线：事件怎么走、状态放在哪、界面按什么宽度画。至于要不要写自己的 mod，原文的建议是从自己的问题开始；它最后一段说的是：做出来每天都用的 mod，就把它分享出去。

## 17 / 自测

下面六道题对应前文的百分比、分桶、宽度、状态与边界，答案默认折叠。

```paper-check
{"title":"读懂 Token Weather 的算术与边界","items":[{"question":"把窗口换成 1,000,000，tokens 设为 361,000，其它不变。百分比、桶与两段缩写各是什么？","hint":"先算 361,000 除以 1,000,000，再看桶的上界与 short 的分段。","answer":"361,000/1,000,000=36.1%，四舍五入 36%；36 不小于 25、小于 50，桶是 Cloudy；short(361,000) 是 361k，short(1,000,000) 是 1M，所以显示 361k / 1M。测试里 Math.round(tokens/2_000) 的捷径在这里会给出 181，是错的，因为窗口不是 200k。","source":"Step 3、Step 4、Step 5，第 05、07、08 章"},{"question":"把 HISTORY 从 12 改成 6，第 9 个回合结束时保留哪几条读数？sparkline 的最大值取自哪里？","hint":"会话开始记 1 条，之后每个主循环回合记 1 条。","answer":"第 9 个回合结束共写入 10 条（1 条会话开始加 9 条回合），只留最后 6 条，即第 4 到第 9 个回合的读数；会话开始的那条已被丢掉。sparkline 的最大值取自这 6 条里的最大 tokens，不是窗口的 200,000。","source":"Step 3、Step 4，第 06、07 章"},{"question":"图 C 末帧显示 81% 与 161.1k。能不能用 81% 乘 200,000 得到 162,000，并说第三个读数是 162,000？","hint":"百分比是四舍五入后的显示值。","answer":"不能。161,100/200,000=80.55%，四舍五入才是 81%；161,100 经 short 显示 161.1k。若按 162,000 算，百分比是 81.0%，显示会是 162k，与截图不符；差值也会从 26.7k 变成 27.6k。百分比与 token 数都经过舍入，不能互相反推精确值。","source":"图 C 末帧、第 08 章"},{"question":"占用率正好是 75.0% 时，横带显示哪个桶？正好 90.0% 呢？","hint":"选桶用的是严格小于。","answer":"75.0% 时，75<75 不成立，落到上界 90 的 Storm；90.0% 时，90<90 不成立，落到 Infinity 的 Compact soon。表格里的 75–89 与 90% and up 与此一致。","source":"Step 4 的 FORECAST、第 07 章"},{"question":"测试通过，能不能说这个 mod 在所有终端里都能正确显示？","hint":"看测试挂了哪个组件、给了多少列、桩掉了什么。","answer":"不能。测试只挂了 AbovePrompt，bodyColumns 给 120，桩掉了 usage，断言了 Clear、Showers、67% of context、+98.3k 四条文本；它没有覆盖 60 列以下、60 到 79 列的满配宽度、真实 usage、子代理排除、热重载后的状态保留与 hasSurvey 让位。测试通过说明这四条断言成立，不说明所有终端与所有会话都正确。","source":"Step 5、第 09、10 章"},{"question":"Blast Radius 的 10 秒预算为什么没有把等待限制在 40 次轮询？","hint":"看 10 秒计的是哪种时间。","answer":"10 秒是 hook 的自有时间，在 API 调用里等待的时间不计。0.25 秒一次轮询，若等待计入，40 次就是上限；但每次 sleep 都在 process.run 里，等待不计，所以 60 秒的等待可以跑 240 次。上限不是 40，而是用户决定或 signal 中止。","source":"Blast Radius 的 Holding a call，第 13 章"}]}
```

<details><summary>原文版本、图像及计算溯源</summary>

- **来源**：Anthropic 开发者博客教程《Getting started with Claude Code mods》，URL https://claude.dev/blog/getting-started-with-claude-code-mods/ ，分类 Tutorials，2026-10-01 发布，作者 Addy Osmani，页面标注阅读时长 11 分钟。
- **抓取**：2026-12-10 14:59:35（北京时间）抓取静态 HTML，311,548 字节，HTTP 200；剥离导航后正文约 27,000 字符。结构完整（引言、How a mod works、Token Weather 六步、Sharing、Two more mods、Four habits、What will you mod），无分页、无付费墙。快照文件的 SHA-256 为 `0988fb6a5aadb57962ed6f37916c1336ee91990dc3a38642dd6432ad5b79a7f5`。
- **无 PDF 版本**：本文为网页教程，无 PDF、无 arXiv ID。
- **配图**：原文七张图（A–G）加一张内联「Hooks form a chain」示意图，版权归 Anthropic。本页嵌入图 C、D、E、F、G 与示意图，共 6 张；视频图用封面帧，图注写明「视频静帧」。图 C、D、F 从 1920×1080 的封面帧裁掉底部白色标题条；图 D、F 另裁掉右侧桌面留白；示意图从页面内联 SVG 渲染的 2400×697 位图缩到 1800×523；全部转成 256 色调色板 PNG，合计约 597KB（611,598 字节）。图 A 未用：封面帧是 Blast Radius 的一个瞬间，右侧面板被画面边缘截断，不能代表「三个 mod 依次展示」的图注，三个 mod 分别由图 C、D、F 覆盖。图 B 未用：它是 860×44 的单行横条静帧，内容与图 C 末帧的横条重复，过窄，单独配图不能增加信息。
- **出入**：原文正文只给 18%、67%、81% 三个百分比；36,100 与 134,400 来自测试代码，161.1k 与 26.7k 来自图 C 末帧截图。原文说 Token Weather「about 80 lines」，没有精确行数。原文说 1.1 MB，没有说十进制还是二进制。原文说 60 列以上画 sparkline，没有说 60 到 79 列时满配内容如何裁切；第 09 章的 78–79 字符是本页按源码与测试值算的。`short(999,999)` 显示 `1000k` 是本页执行同一段函数得到的边界行为，原文没有提。
- **利益相关**：来源为 Anthropic 官方开发者博客，教程中的 API、命令与三个示例 mod 都来自 Anthropic 或其 playground 仓库；文章鼓励读者使用这些接口与市场，建议与自家产品存在关联。
- **本页自建内容标注**：全部行间公式是把原文源码里的算术写成式子，不是原文给出的公式；14 处手算是对原文示例值、测试桩、截图读数与源码关系的复算或推算，不是原文测量。标为「本页读源码」「本页读截图」的判断（60 列门槛与满配宽度的落差、short 的 1000k 边界、图 G 五个编辑的分布）都不属于原文。未运行 Claude Code，未安装任何 mod，未接触作者的 playground 仓库；读图与复算都不构成对教程结论的独立实验验证。

</details>
