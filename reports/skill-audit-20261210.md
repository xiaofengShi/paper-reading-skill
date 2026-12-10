# Paper Reading Skill 审核

2026 年 12 月 10 日。行为与内容审核以 `fc08b9c` 为基线，覆盖 Skill 入口、阅读协议、样例登记、运行包、渲染与发布检查。已有 50 篇阅读，其中 15 篇 Brief、35 篇 Deep。目录调整在同一工作区完成。

## 优先处理

### 核对首屏、图表和摘要的证据口径

《Unhobbling agent harnesses》中文深读的首屏把四项成本实验概括为「准确率没有提高」。原文对验证仪式和逐调用评审明确报告无性能或准确率增益。强制委派和强调词的两项对照则只给出了成本结果。当前目录摘要保留了这个区别，阅读首屏和第 14 章的对照卡扩大了结论。类似于此，图 10 的平均成本与准确率是审计后的总体结果，分别来自八项单独测量，不能当作每项各自的准确率结果。建议为头条结果保留一份简短的核对记录，注明实验、指标、对照、结果及未报告项，使用同一记录核对首屏、正文、图表、题解和目录摘要。 [深读首屏](https://github.com/xiaofengShi/paper-reading-skill/blob/fc08b9ca42f415f86ca0cbf887c5dae8fcafa508/examples/claude-unhobbling-agent-harnesses-deep-read.md#L31) · [第 14 章对照卡](https://github.com/xiaofengShi/paper-reading-skill/blob/fc08b9ca42f415f86ca0cbf887c5dae8fcafa508/examples/claude-unhobbling-agent-harnesses-deep-read.md#L506) · [原文图 2、3、6、9、10](https://claude.dev/blog/unhobbling-agent-harnesses/)

### 为交付物检查页内跳转

两个临时 Markdown 样例均以退出码 0 成功渲染。一份有标题和正文、无二级标题，首屏生成的 `#section-1` 无目标。另一份引用了缺失的 `#ref-1`，读者可见的引文链接无效。本次扫描的 50 篇已发布阅读没有这两类断链，也没有重复 ID。建议无章节时将首屏按钮指向正文，并在交付检查中校验唯一 ID 和页内引用目标。渲染器仍可用来预览未完稿。 [渲染器页面模板](https://github.com/xiaofengShi/paper-reading-skill/blob/fc08b9ca42f415f86ca0cbf887c5dae8fcafa508/scripts/render-reading.cjs#L227) · [交付质量门槛](https://github.com/xiaofengShi/paper-reading-skill/blob/fc08b9ca42f415f86ca0cbf887c5dae8fcafa508/evals/reading-quality.md#L7)

### 让目录链接指向实际核查的版本

登记表有 16 个 arXiv 编号未固定版本。以 HarnessTax 为例，审计源记录了 `2612.05657v1` 和 PDF 哈希，目录链接则打开 `2612.05657` 的最新版本。论文修订后，读者可能按不同版本查图表。建议优先根据已记录的版本回填目录链接，并把当前已有的 `npm run check:readings` 纳入 CI，确保 README 索引和语言、模式字段一起核验。网页文章可使用现有的抓取日期和正文快照哈希。 [阅读登记表](https://github.com/xiaofengShi/paper-reading-skill/blob/fc08b9ca42f415f86ca0cbf887c5dae8fcafa508/readings.json#L772) · [HarnessTax 审计源](https://github.com/xiaofengShi/paper-reading-skill/blob/fc08b9ca42f415f86ca0cbf887c5dae8fcafa508/examples/harnesstax-deep-read.md#L763) · [现有 CI](https://github.com/xiaofengShi/paper-reading-skill/blob/fc08b9ca42f415f86ca0cbf887c5dae8fcafa508/.github/workflows/ci.yml)

## 后续优化

- **同步预览图和阅读模式。** 首页 MiMo-V2.6 预览图的角标写着 `DEEP READ`，登记表和阅读页标为 Brief。更改显示模式时应同时核对首页预览、社交封面、目录和阅读页。 [首页预览源](https://github.com/xiaofengShi/paper-reading-skill/blob/fc08b9ca42f415f86ca0cbf887c5dae8fcafa508/docs/assets/atlas-preview.svg#L15) · [MiMo-V2.6 登记](https://github.com/xiaofengShi/paper-reading-skill/blob/fc08b9ca42f415f86ca0cbf887c5dae8fcafa508/readings.json#L35)
- **验证 Skill 实际决策。** 50 篇均有对应的读者任务，35 篇 Deep 均能检出覆盖记录文字。这些记录的存在可以自动核验，质量仍需按具体段落和原文判断。35 篇带 Agent 标签，46 篇为中文。建议优先补充可重复的运行案例，覆盖一个证明型论文、一个要求 Deep 但只取得摘要的请求，以及一份面向新手的英文 Brief。重点核验会否重建证明、明确保留未完成状态，以及按背景解释必要前置概念。 [类型规则](https://github.com/xiaofengShi/paper-reading-skill/blob/fc08b9ca42f415f86ca0cbf887c5dae8fcafa508/references/paper-types.md) · [读者任务](https://github.com/xiaofengShi/paper-reading-skill/blob/fc08b9ca42f415f86ca0cbf887c5dae8fcafa508/evals/reader-tasks.md)
- **把体积检查放到发布前。** 单篇 HTML 的中位体积为 1.41 MiB，Jeveration 为 20.46 MiB，OpenDS-World 为 19.23 MiB。可先提示图片贡献最大的几个文件，依现有裁图指南缩小体积，并复查图中最小标签的清晰度。单文件离线交付可以继续使用。 [裁图与编码指南](https://github.com/xiaofengShi/paper-reading-skill/blob/fc08b9ca42f415f86ca0cbf887c5dae8fcafa508/references/figure-extraction.md)
- **整理低频分支的入口。** Skill 保持了简短的工作主线，Brief、Deep 和读者背景的区分清楚。 `references/multi-agent.md` 当前没有从执行入口引用，可在明确要求分工时引入。执行入口对其他输出语言要求等效本地化，但内置初始化与渲染只支持英文和简体中文，可明确说明如何选择自定义本地化路径。 [Skill 入口](https://github.com/xiaofengShi/paper-reading-skill/blob/fc08b9ca42f415f86ca0cbf887c5dae8fcafa508/SKILL.md) · [可选分工](https://github.com/xiaofengShi/paper-reading-skill/blob/fc08b9ca42f415f86ca0cbf887c5dae8fcafa508/references/multi-agent.md)

## 本次验证

- 入口元数据校验通过。Node.js 20 下的运行测试、生成文件检查、doctor，以及临时目录中的轻量包依赖安装与 doctor 均通过。运行包有 33 个文件，约 286 KiB，依赖安装后另计。
- 结构扫描覆盖全部 50 篇已发布 HTML。原文对照重点检查了最新深读的成本与准确率表述。两份 README 已修正对样例含自测和综述覆盖的描述。50 篇中 40 篇使用原生 `paper-check` 块，读者任务另有完整索引。 [中文目录](../docs/readings-zh.html) · [英文目录](../docs/readings.html)
- Chrome 对中英文首页与目录执行了 194 项检查，覆盖 320、390、768、1440 像素宽度、搜索和组合筛选、分页、键盘、关闭脚本后的全集浏览、单篇和教程跳转以及实验包下载。
- 本次没有逐篇重核科学内容，也未运行论文实验或真人读者研究。页面验证使用本地生成的站点。
