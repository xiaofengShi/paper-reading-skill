<!-- paper-reading-lang: zh-CN -->
<!-- paper-reading-theme: cobalt -->
<!-- paper-reading-mode: deep -->
# 有限参考库秩检验的系统审计（FiniteRank）

<span class="source-ref">论文来源：Xiaofeng Shi, Qian Kou, Hua Zhou（BAAI），*Auditing Rank-Based Evaluation with Finite Reference Banks*，arXiv:2612.21959v2（cs.LG；cross-list stat.ME, physics.geo-ph）及配套 47 页精简附录预印本（finiterank v0.3.0，2026 年 12 月，PDF SHA-256: `e10348928905f5a288c4426ce660aef9d1f859caf2c7aed7f69c64bb4aa75b70`）。</span>

<!-- Audit:
- Source identity: Auditing Rank-Based Evaluation with Finite Reference Banks, Xiaofeng Shi, Qian Kou, Hua Zhou (BAAI), arXiv:2612.21959, 47-page signed preprint (pp. 1–9 main text, pp. 10–12 References, pp. 13–47 Appendices A–G; 6 figures, 30 numbered tables across 28 table files + bayliss_appendix.tex; 8 archived secondary tables in EXTENDED_AUDITS.md). PDF SHA-256 e10348928905f5a288c4426ce660aef9d1f859caf2c7aed7f69c64bb4aa75b70.
- Access & coverage: Full LaTeX source (manuscript.tex, macros_verified.tex, bayliss_appendix.tex, all 28 tables/tab_*.tex, REPRODUCE.md, claims.csv) and all 6 rendered PNG figures inspected directly. Zero access gaps.
- Assumed reader & calibration: Researcher or ML/statistics practitioner with basic probability, hypothesis testing, and density/anomaly/SBI intuition, new to this paper and unfamiliar with seismology (CSEP/ETAS/SMASH). Seismological catalog/grid terminology is bridged on first use; standard probability/conformal basics are not retaught.
- Interaction decision: An embedded exact-BigInt interactive lab (finiterank-lab-rank-interval.html) is included in Ch. 05 because changing (m, b, e, a) and toggling inclusive vs. strict boundaries directly reveals the exact-fraction feasibility floor (m_req = 39 vs. 40 on Italy day 5019) and abstention-cause transitions; static figures and worked prose suffice for all other chapters.
- Interactive lab audit: assets/finiterank-lab-rank-interval.html uses pure BigInt exact-rational arithmetic (fractions [b/(m+1), (b+e+1)/(m+1)]) to demonstrate teaching examples and 3 real-case boundary presets (Italy day 5019, Bayliss m=12 underpowered, Bayliss SRMSNK 2011–2016). Labeled as an exact-rule calculator, not an empirical simulation; full worked default and no-script explanation appear in adjacent prose.
- Verification limits: Automated lint/render + headless browser viewport/overflow/interaction checks verify delivery integrity; scientific validity and experimental reproduction rest on the paper's proofs and accompanying verification artifacts, not on this HTML reading alone.
-->

<!-- Deep Reading coverage
| Source section / object | Role in the argument | Explanation location / status |
| --- | --- | --- |
| Abstract & Sec. 1 (Introduction, Fig. 1) | Core paradox: sparse support excises rejections; 10k ETAS 64 flips & fine-grid STPP 207/216 | Ch. 01 / explained |
| Sec. 2 (Setting, Def. 1, Table 1) | Gridded catalog notation, native pyCSEP 0.6.3 S-test, Mode I–III taxonomy | Ch. 01, Ch. 02, Ch. 03 / explained |
| Sec. 3 (Prop. 2, Eq. 1, Prop. 3, Thm. 1, Thm. 2) | Reuse optimism, Poisson removal/invalidity, tie dominance, proportional limit, catalog-singleton law | Ch. 03, Ch. 04 / explained |
| Sec. 4 (Prop. 1, Prop. 4, Prop. 5, Prop. 6, Rem. 1, Fig. 2, Table 2) | Rank symmetry, LOO/Split, exact 3-valued rules, Brier reverse monotonicity, contiguous hybrid strata, adaptive grid warning | Ch. 02, Ch. 05, Ch. 06 / explained |
| Sec. 5 & App. C (Tables C.1–C.4) | 92k+40k synthetic null/power/Brier/Prop. 6 partition & Neyman–Pearson ceiling | Ch. 06, Ch. 07 / explained |
| Sec. 6 & App. D (Fig. 3, Table 3, Tables D.1–D.6) | CA 280d & IT 168d/196d quadtree audits, prespecified IT miss (-2.64 pp), long-window known-wrong ETAS | Ch. 08 / explained |
| Sec. 7 & App. E (Eq. 2, Table 4, Fig. E.1, Tables E.1–E.7, Bayliss) | 10k CA ETAS 64 flips, paired SMASH–ETAS, Bayliss 18-cell inlabru, dual-grid STPP, Eq. 2 separation, masked ETAS power loss | Ch. 09 / explained |
| Sec. 8 & App. F (Fig. 4, Table 5, Tables F.1–F.5) | Digits PCA-KDE, PyOD 2.0.5/3.6.9 150-fit 2x-duplication controls, 160-model MDN/RQ-NSF SBI & discrete-null Talts SBC | Ch. 10 / explained |
| Sec. 9 & App. A, B, G (Tables A.1–A.2, Proofs, spatial_rank exactness) | 3-step auditing protocol, proofs & counterexamples, zero-dependency spatial_rank architecture, limitations & licensing | Ch. 04, Ch. 05, Ch. 11 / explained |
| Secondary archived tables (EXTENDED_AUDITS.md) | 8 superseded/secondary tables & 5 duplicate figures archived outside main PDF | Ch. 11 / secondary omission with reason (archived externally by authors) |
-->

<!-- Headline evidence check
1. Claim: On fine-grid (0.1 deg) Open MIT Neural STPP (10,000 refs/day, 27 days, 3,988 nonempty targets), native pyCSEP invalidates 250/3,988 targets, absorbing 207/216 pooled LOO null rejections and dropping valid native rejection to 0.78% (29/3,738), while LOO reaches 5.42% (216/3,988, 0% invalid) and Split reaches 5.02% (200/3,988 float; 199/3,988 = 4.99% exact integer).
   - Source: arXiv:2612.21959 (47p preprint), Abstract, Sec. 7.1, Table 4B, Table E.5 Panel B, App. E.3.
   - Comparator/denominator/scope: Same draws on 0.5 deg (1/3,988 invalid, 6.04% native vs 5.09% LOO) vs 0.1 deg; exact-count LOO still loses 58.7% expected rejections to invalidity; normalized -2 log sigma refit replicates (197/208 among 243/3,992). Post hoc masked ETAS power check loses 3.6–65.6 pp across 15/16 cells (1/16 cell +2.2 pp).
   - Rendered consistency: Verified in hero map, Ch. 01, Ch. 09, experiment atlas, and Ch. 12 self-check.
2. Claim: In PyOD 3.6.9 (150 fits: 5 cohorts x 10 splits x 3 detectors, 4,450 normal / 4,350 anomaly anchors), equal-size peer swaps flip up to 17.40% (DIF), 3.98% (ECOD), and 7.40% (COPOD) of anomalies; exact 2x query duplication yields 0/4,350 shifts for DIF vs 173 (3.98%) ECOD and 254 (5.84%) COPOD flips; pointwise wrappers yield 0 flips across all 6 contexts, yet Bike Sharing pointwise DIF detects only 0.10%.
   - Source: Sec. 8, Fig. 4(a), Table 5A, Table F.4.
   - Scope/caveat: Shuttle reuses one official split across 10 records; bootstrap CIs condition on the fixed 5 cohorts and 3 detectors.
   - Rendered consistency: Verified in hero map, Ch. 10, paired chart, experiment atlas, and Ch. 12.
3. Claim: Across 160 neural SBI models (80 MDN + 80 RQ-NSF, 4 sbibm tasks, 5 seeds, 840k evals), swapping input standardizations inflates LOO KDE rejection by +40.14/+49.80 pp (MDN) and +43.24/+44.78 pp (RQ-NSF), while exact discrete-null Talts SBC bin weights reduce neural-null chi2_27 from 129.75/191.44 to 15.64 (p=0.959) / 37.37 (p=0.088) while retaining prior-shift statistics 18,478.60 / 20,073.21.
   - Source: Sec. 8, Fig. 4(b)-(c), Table 5B, Table F.5.
   - Scope/caveat: MDN vs RQ-NSF co-varies architecture, optimizer lr, and step budgets; SBC evaluates univariate coordinate-0 ranks rather than learned multivariate C2ST.
   - Rendered consistency: Verified in hero map, Ch. 10, experiment atlas, and Ch. 12.
-->

```paper-map
{
  "thesis": "当参考样本库有限且空间支集稀疏时，检验程序自身的样本内复用、不对称事件过滤、查询批耦合与跨变换失配会系统性扭曲秩检验结果——甚至恰好吞掉校准检验本应拒绝的异常样本；以「秩对称性（Rank Symmetry）」为统一标尺，可在理论、算法与跨领域工程上同步诊断并精确修复这三类失效。",
  "reader": "具备基础概率统计或机器学习背景、尚未读过本文的科研与工程读者；文中涉及的地震学网格目录预测术语（CSEP、ETAS、SMASH、STPP、inlabru）将在首次出现时给出直觉桥接。",
  "goals": [
    "用统一的秩对称判据解释样本内复用、支集删除、PyOD 批耦合与 SBI 跨标准化为何同源",
    "手工追踪一个 3 格 4 目录教学算例，核验原生检验失真、对称 LOO 评分与精确有理数三值区间",
    "读懂 Theorem 1 比例极限、Theorem 2 目录孤例缺失质量定律与 Eq. (2) 私有槽位分离证书的假设边界",
    "结合正反两面实证（含未达目标的前瞻意大利对比与 Bike 0.10% 检出），判断何时应采用 LOO、Split 或连续混合分层"
  ],
  "outcome": "建立有限参考库秩检验的完整诊断理论（Theorem 1–2、Eq. 2、Prop. 1–6）、零依赖精确算术库 spatial_rank（finiterank v0.3.0）及跨越地震学、PyOD 3.6.9 与 160 模型神经 SBI 的统一实证审计。",
  "outcomeSource": "PDF Abstract, §§1–9, Apps. A–G",
  "items": [
    {
      "number": "01",
      "label": "核心悖论",
      "signal": "静默失效",
      "text": "表面正常的通过率可能掩盖大规模逐案翻转与有效拒绝丢失：加州 10k ETAS 看似 874 vs 876 通过却反向翻转 64/969 案；神经 STPP 细网格 250/3,988 无效样本吞掉 207/216 个 LOO 拒绝。",
      "source": "PDF Abstract, §1, §7, Table 4"
    },
    {
      "number": "02",
      "label": "统一判据",
      "signal": "秩对称性",
      "text": "Prop. 1 提出唯一核心试金石：将待测目标与任一参考样本互换位置，双方得分与筛选规则是否保持不变？据此统一归类 Mode I（复用）、II（过滤）、IIIa（批耦合）与 IIIb（跨变换）。",
      "source": "PDF §2, §4, §8, Table 1"
    },
    {
      "number": "03",
      "label": "诊断理论",
      "signal": "Thm. 1 & 2",
      "text": "Theorem 1 刻画独立落点比例极限（32 合成端点误差 ≤1.1 pp）；Theorem 2 放松独立假设，仅凭参考库孤例 O_j=1 即可有限样本无偏预测聚集目录的缺失质量与无效率，无需额外仿真。",
      "source": "PDF §3.1, App. B, Fig. B.1, Fig. E.1"
    },
    {
      "number": "04",
      "label": "精确修复",
      "signal": "spatial_rank",
      "text": "以置换行对称 LOO / 独立 Split、精确有理数三值区间、连续可行性混合分层（Prop. 6）、逐点包装器与离散零分布 Talts SBC 修复四类失效，并明确标出自适应选网格的 5%→7.5% 陷阱。",
      "source": "PDF §4, §8, Fig. 2, Table 2, App. G"
    },
    {
      "number": "05",
      "label": "跨域实证",
      "signal": "正反兼报",
      "text": "覆盖 92k+40k 合成面板、加州/意大利 ETAS、SMASH、STPP、inlabru、150 拟合 PyOD 3.6.9 与 840k 次 160 模型 SBI 评测；同步前置意大利 -2.64 pp 未达标、Bike 0.10% 检出等负结果。",
      "source": "PDF §§5–9, Figs. 1–4, Tables 3–5"
    }
  ]
}
```

## 01 / 核心问题：为什么「通过率正常」反而可能漏掉真正错配的模型

在许多科学计算与机器学习场景中，人们无法写出模型的解析似然函数，只能从待评估的生成模型中模拟出一批有限的参考样本（称为**参考库 / reference bank**，含 $2K$ 个模拟样本），再把真实观测 $o$ 与这批模拟样本一起打分、排序，用观测得分在参考得分中的**经验分位数（秩检验 / rank test）**决定是否拒绝该模型。

本文最早从地震预测评测基准 **EarthquakeNPP** [4](#ref-4) 中的 **pyCSEP 空间 S-检验（spatial S-test）** [5](#ref-5) 切入，随后将同一原理推广至异常检测库 **PyOD** [7](#ref-7) 与神经模拟推断 **SBI / Talts SBC** [8](#ref-8)。为方便无地震学背景的读者快速进入，先用三句话建立核心概念桥接：

- **网格与目录（Grid & Catalog）**：将地理区域划分为 $J$ 个空间网格单元（例如加州 RELM 标准网格有 $J = 7{,}682$ 个单元）。一段预测窗口内发生的所有地震构成一个非负整数计数向量 $c \in \mathbb{N}^J$，称为一份**目录（catalog）**，其总地震数为 $n_c = \sum_{j=1}^J c_j$（PDF §2）。
- **参考库（Reference bank）**：地震概率模型（如余震自激发模型 **ETAS**、深度学习点过程 **SMASH** 或神经时空点过程 **STPP**）每次向前模拟 1 天或多年，生成 $2K$ 份模拟目录 $c_1, \dots, c_{2K}$ 组成参考库。
- **原生空间 S-检验（Native S-test）**：pyCSEP 将这 $2K$ 份模拟目录的所有事件汇总成一个经验空间分布 $\hat q$，用 $\hat q$ 对所有非空模拟目录与真实观测 $o$ 分别算平均对数似然，再看 $o$ 的得分排在模拟目录的第几分位。如果观测 $o$ 中有事件落在了参考库从未采样到的空格（$F_j = 0$），原生实现会直接**丢弃这些事件**；若 $o$ 的全部事件都被丢弃，该次检验便返回 **无效（not valid）**（PDF §2, Def. 1）。

表面看，这像是一个无害的边界处理细节。但本文揭示了一个极具反直觉的统计现象：**当网格较细或参考库有限时，参考库复用与不对称删事件并不是随机丢弃噪声，而是系统性地把「校准检验本来最应该拒绝的案例」剔除或掩盖**。正文开篇即摆出三个实证反例（PDF §1, §7, §8）：

1. **万级参考库也藏着 64 次反向翻转**：在加州 10,000 目录/天的 ETAS 基准（105 天、980 个非空目标）上，按 EarthquakeNPP 双尾规则，原生检验通过 874 例、对称留一（LOO）通过 876 例——汇总通过数几乎一模一样；但逐案核对 969 个有效配对后发现，双方在 **64 例上给出完全相反的判决**（31 例仅原生通过、33 例仅 LOO 通过），另有 11 例被原生判为无效（PDF §1, §7, Table 4A）。
2. **加密网格吞掉 95.8% 的校准拒绝**：在意大利神经 STPP 的完全相同模拟抽样上（27 天、3,988 个非空目标），仅把评估网格从 $0.5^\circ$（624 格）细化到 $0.1^\circ$（15,600 格），原生无效率便从 $1/3{,}988$ 飙升至 **$250/3{,}988$（6.27%）**。惊人的是，这 250 个被当作「无效」剔除的样本竟然吸走了校准 LOO 全部 216 次 5% 下尾拒绝中的 **207 次**，导致原生有效拒绝率断崖跌至 **$0.78\%$（$29/3{,}738$）**——让一个本该按 5% 正常波动的检验显得「异常安静」（PDF §1, §7.1, Table 4B）。
3. **跨域 ML 评测管道的同源失效**：在表格异常检测库 **PyOD 3.6.9**（150 次拟合）中，仅替换同一测试批里的同伴样本即可翻转高达 **17.40%** 的异常判决；在 160 个神经 SBI 模型（84 万次评估）中，错配输入标准化会让拒绝率暴涨 **+40 至 +50 个百分点**，而忽略离散秩箱宽不均会把零假设下的 Talts SBC $\chi^2_{27}$ 虚高至 129.75 / 191.44（PDF §8, Table 5）。

![不同参考库预算下四种正确空间律的有效拒绝率曲线与无效率柱状图](assets/finiterank-fig1-budget-sweep.png)

*原论文 Fig. 1，PDF p. 2。在加州 7,682 格 RELM 网格的四种正确零假设模型（均匀/热点 × 稀疏 $\lambda=2$/高活跃 $\lambda=20$）下，横轴为参考目录数 $2K \in [128, 10{,}000]$，折线为有效样本上的 5% 拒绝率，灰色柱为整目录无效率，阴影带为名义校准带 $5 \pm 1.5\%$。阅读要点：在均匀高活跃（左下）上原生拒绝率高达 69.0%，到 10k 仍达 22.7%；在均匀稀疏（左上）上 512 目录时 74% 以上直接无效；在热点高活跃（右下）上原生先被删除效应压低至 0.1%，到 10k 反而反弹至 7.4%；而独立 Split（绿线）与对称 LOO（菱形）在所有预算下均稳居 5% 校准带内且 0% 无效。*

```paper-contrast
{
  "title": "两种范式的根本分叉：原生 pyCSEP 检验 vs. 秩对称修复（spatial_rank）",
  "intro": "两套流程处理完全相同的模拟目录库与真实观测，唯一分水岭在于是否保持「观测与参考样本可互换」的秩对称性。",
  "branches": [
    {
      "name": "原生 pyCSEP 空间 S-检验",
      "lead": "参考库同时充当密度估计器与对比基准，且仅对观测执行未覆盖事件删除",
      "scope": "原始 EarthquakeNPP / pyCSEP 0.6.3 基准流程",
      "judge": "以参考库合并频率直接打分，观测落入空格则删事件，全删则判 not valid；采用含结值经验分位数",
      "signal": "样本内复用把参考得分往上拉，不对称删除又把最难拟合的稀疏目标直接剔除出有效集，两股偏差互相拉扯甚至相互掩盖",
      "why": "历史实现沿袭直观的「用模拟算密度再比排名」，未做留一剔除或平滑，导致正确模型在 512 目录时误拒 >68% 或无效 >74%",
      "source": "PDF §§2–3, Def. 1, Fig. 1, Fig. 2(a)"
    },
    {
      "name": "秩对称修复（spatial_rank / finiterank）",
      "lead": "用置换行对称 LOO 或独立 Split 隔离拟合，用平滑保留全部事件，并用精确有理数输出三值判定",
      "scope": "网格点过程、异常检测阈值校准与神经 SBI 评测",
      "judge": "增广面板上每个目录同等参与留一打分（或严格独立划分），输出精确分数区间 [b/(m+1), (b+e+1)/(m+1)] 与通过/拒绝/弃权三值",
      "signal": "可交换条件下每个得分位置等概率落入任意排名槽位，随机化 p 值严格服从 [0,1] 均匀分布，且 0% 无效、消除浮点结值伪差异",
      "why": "从根本上满足 Prop. 1 秩对称充分条件，同时辅以 Theorem 2 预检与 Prop. 6 连续可行性分层应对计数偏移与小分层弃权",
      "source": "PDF §4, Prop. 1, Prop. 6, Fig. 2, Table 2"
    }
  ]
}
```

## 02 / 统一视角：秩对称（Rank Symmetry）与三类失效模式

这篇论文最核心的理论提炼，是将地震目录、表格异常检测和神经后验诊断中看似迥异的统计翻车，收束到一个单一判据——**秩对称性（Rank Symmetry，Prop. 1）**（PDF §1, §4, §8）：

> **核心试金石**：在正确模型下，如果把待测目标 $o$ 与参考库中任意一个参考样本 $c_i$ 互换角色，整套打分映射、筛选规则与批处理上下文是否保持对称？

只有当满足下面两条路径之一（并配合对称筛选与至少 1 个有效参考样本 $m \ge 1$），秩检验才拥有有限样本精确校准保证（PDF §4, Prop. 1）：
- **独立拟合路径（Split）**：打分函数 $S(\cdot)$ 仅由与「校准集 + 测试目标」完全独立的拟合集学得，且对校准点与测试点逐点施加同一映射；
- **联合置换行对称路径（Equivariant LOO）**：把参考样本与目标拼成一个增广面板 $D = (c_1, \dots, c_{2K}, o)$，得分向量对面板内任意排列置换保持等变（permutation-equivariant），即交换任意两项的输入位置，其输出得分也精确交换。

一旦违反上述对称性，失效便清晰落入表 1 总结的三类模式（PDF §2 Table 1, §8）：

| 失效模式 | 破坏环节与代表案例 | 对应修复 |
| --- | --- | --- |
| Mode I（复用） | 参考样本同时拟合与排秩（pyCSEP 复用、PCA-KDE 99.9% 误拒） | Split 或对称 LOO |
| Mode II（过滤） | 仅对目标删未覆盖事件（细网格 STPP 250/3,988 无效吞 207/216 拒绝） | 平滑 LOO + Thm. 2 |
| Mode IIIa（批耦合） | 测试批统计量混入查询得分（PyOD 3.6.9 换同伴翻转 17.40% 异常） | 固定参数逐点包装 |
| Mode IIIb（跨变换） | 错配标准化与离散等权箱（SBI +40–50 pp；SBC 虚高 129.75/191.44） | 自有变换 + 精确权重 |

### 教学算例：用 3 格 4 目录手工走通全流程

为让后续公式不再抽象，先构造一个极简**教学算例（非论文实测数据，纯算术演示）**，并在第 03–05 章重复使用。设网格仅有 $J = 3$ 个单元，参考库含 $2K = 3$ 份模拟目录，观测目标为 $o$：

- 参考目录：$c_1 = (2, 0, 0)$、$c_2 = (1, 1, 0)$、$c_3 = (0, 2, 0)$（每份各含 $n_c = 2$ 个事件）；
- 观测目标：$o = (0, 0, 1)$（含 $n_o = 1$ 个事件，落在第 3 格）。

立刻可以算出参考库汇总计数为 $F = c_1 + c_2 + c_3 = (3, 3, 0)$，总事件数 $M = 6$。对比两种处理方式：
1. **原生 pyCSEP**：由于第 3 格的参考计数 $F_3 = 0$，原生规则删除观测 $o$ 的唯一事件，截断后的 $o'$ 为空，检验直接返回 **`not valid`（无效）**——明明观测落在模型从未预测过的空间区域，检验却拒绝发声。
2. **对称平滑 LOO（$\tau = 1, J = 3$）**：将目标并入增广面板，总计数 $T = (3, 3, 1)$，总事件数 $M_{\mathrm{tot}} = 7$。逐一留出当前目录并加均匀拉普拉斯平滑 $\tau / J = 1/3$：
   - 留出 $o$：剩余 $T^{(-o)} = (3, 3, 0)$，分母 $7 - 1 + 1 = 7$，第 3 格平滑概率为 $(0 + 1/3)/7 = 1/21$，得 $S_{\mathrm{LOO}}(o) = \ln(1/21) \approx -3.045$；
   - 留出 $c_1$：剩余 $T^{(-c_1)} = (1, 3, 1)$，分母 $7 - 2 + 1 = 6$，第 1 格概率 $(1 + 1/3)/6 = 2/9$，得 $S_{\mathrm{LOO}}(c_1) = \ln(2/9) \approx -1.504$；
   - 留出 $c_2$：剩余 $T^{(-c_2)} = (2, 2, 1)$，分母 $6$，第 1、2 格概率均为 $(2 + 1/3)/6 = 7/18$，得 $S_{\mathrm{LOO}}(c_2) = \ln(7/18) \approx -0.944$；
   - 留出 $c_3$：与 $c_1$ 对称，$S_{\mathrm{LOO}}(c_3) = \ln(2/9) \approx -1.504$。

所有 4 份目录都得到有限、可比的得分，0% 事件被丢弃；观测 $o$ 排在最低位（$b = 0$ 个参考比它更低，$e = 0$ 个平局，$m = 3$），对应精确秩区间 $[0/4, 1/4] = [0, 0.25]$。至于为什么随机化 $p(U) = U/4$ 在四项完全可交换时仍严格给出 5% 拒绝率，第 05 章将结合精确三值规则继续算完这一步。

## 03 / 原生检验的三重失真机理：复用、删除与结值主导

本文第 2–3 节对 pyCSEP 0.6.3 原生空间 S-检验做了源码级精确建模（PDF §2 Def. 1, App. C.1 验证 6/6 结构与 6/6 $p$ 值零误差对齐）。设参考库合并计数为 $F = \sum_{i=1}^{2K} c_i$，总事件数 $M = \sum_j F_j$，经验频率 $\hat q_j = F_j / M$。对每个非空参考目录 $c$，原生得分为其事件上的平均对数频率：

$$
S(c) = \frac{1}{n_c} \sum_{j:\,c_j > 0} c_j \log \hat q_j
$$

对观测目录 $o$，原生流程将其限制在参考库非零支集 $\mathcal{S} = \{j : F_j > 0\}$ 上得到截断目录 $o'$；若 $M = 0$ 或 $o'$ 为空则返回无效。记 $m$ 个非空参考中得分严格低于 $S(o')$ 的有 $b$ 个、与之相等的有 $e$ 个，结值占比 $\kappa = e / m$，则原生包含型下尾与上尾分位数为：

$$
\begin{aligned}
p_{\mathrm{nat}}^- &= \frac{b + e}{m}, \\
p_{\mathrm{nat}}^+ &= \frac{m - b}{m}
\end{aligned}
$$

注意两者之和为 $p_{\mathrm{nat}}^- + p_{\mathrm{nat}}^+ = 1 + \kappa$，当存在大量平局（$\kappa > 0$）时并不互补。围绕这套定义，本文解剖出三种彼此叠加甚至互相抵消的失真机理（PDF §3）：

### 机理一：样本内复用乐观偏置（Proposition 2）

即使参考库没有任何空格，参考目录 $c_i$ 的事件已经包含在 $F$ 之中，相当于「自己给自己投票」。本文在 **Proposition 2** 与附录 B 中给出了严格的分布级证明与单样本确定性界（PDF §3, App. B）：

- **均匀落点严格偏高**：条件于总计数向量 $F$ 与目录大小，参考事件按经验频率 $h_j = F_j / M$ 分布，其期望得分为 $\sum_{j \in \mathcal{S}} h_j \log h_j$；而独立的观测事件落在非零支集 $\mathcal{S}$ 上时呈均匀分布，期望得分为 $|\mathcal{S}|^{-1} \sum_{j \in \mathcal{S}} \log h_j$。由于 $h_j$ 与 $\log h_j$ 同序，**切比雪夫和不等式**直接推出参考期望严格高于观测期望（仅当 $h$ 在 $\mathcal{S}$ 上为常数时取等）。
- **无删除平滑情形下的正向间隙**：即便加入均匀平滑 $\tilde q_j = (F_j + \tau/J)/(M + \tau)$ 避免删除，均匀律下的得分差仍等于对称 KL 散度：

记对称 KL 散度为 $\Delta_{\mathrm{KL}}$：

$$
\Delta_{\mathrm{KL}} = D_{\mathrm{KL}}(\tilde q \Vert p) + D_{\mathrm{KL}}(p \Vert \tilde q)
$$

则平滑复用间隙为：

$$
\mathbb{E}[\tilde S(c_i) - \tilde S(o) \mid F] = (1 + \tau/M)\Delta_{\mathrm{KL}}
$$

- **一阶渐近率与真实代价（Approximation 1 / App. B）**：多项分布二阶展开表明，该复用间隙的期望量级为 $(J - 1)/M \approx J/M$。因此，在 7,682 格均匀模型上，即使把参考目录堆到 10,000 份，复用误拒率仍高达 **22.2%**（Table C.1）；按正文估算，要把均匀律的原生误拒压到 6% 以内，大约需要 **950,000 份**参考目录（PDF App. B）。
- **非均匀热点上的符号反转（反直觉关键点！）**：若真实分布非均匀（如热点网格 80% 质量集中在 10% 格子），删除未覆盖事件相当于把观测分布重加权为 $p_j^{\mathcal{S}} = p_j / \sum_{k \in \mathcal{S}} p_k$——专挑低概率背景格丢弃、专留高概率热点格。于是 $p^{\mathcal{S}}$ 在高 $\log h_j$ 格子上的权重反而可能超过参考经验分布 $h$ 本身，把原本为正的复用间隙**反转成负值**！这精准解释了 Fig. 1 右下角（Hotspot $\lambda = 20$）为何在 512 目录时原生拒绝率反常跌至 **0.2%**（被删除偏置压过头），直到 10,000 目录空格基本消失后，复用偏置重新占优才反弹回 **7.1%**（PDF §3, Table C.1）。

### 机理二：事件删除与整目录无效率（Equation 1）

在各网格独立泊松计数 $c_{ij} \sim \mathrm{Poisson}(\lambda p_j)$ 下，格 $j$ 在 $2K$ 份参考中全为零的概率为 $q_j = \exp(-2K\lambda p_j)$。由此可得事件级删除比例为 $\sum_j p_j q_j$，而观测目录非空却全部事件落入空格（整目录无效）的精确概率为 **Equation (1)**（PDF §3）：

令单格无支持因子为 $u_j$、全网格积为 $P_0$：

$$
u_j = q_j + (1 - q_j)e^{-\lambda p_j}
$$

$$
\Pr(\text{not valid} \mid n_o > 0) = \frac{\prod_{j=1}^J u_j - e^{-\lambda}}{1 - e^{-\lambda}}
$$

以加州 RELM 网格（$J = 7{,}682$）、均匀 $\lambda = 2$、512 份参考为例：单事件删除率高达 **87.52%**，而整目录无效率为 **74.46%**（与全部 12 组合成实测误差在 1.3 pp 以内，同面板实测 74.0%）（PDF §3, Table C.1）。

### 机理三：单事件格与结值主导（Proposition 3）

在稀疏参考库中，许多被覆盖的格子恰好只出现过 1 个参考事件（$F_j = 1$）。**Proposition 3** 指出：只要非空截断目标 $o'$ 的全部事件都落在 $F_j = 1$ 的格子里，它的得分必然等于支集上的全局最小值 $S(o') = \log(1/M)$（PDF §3）。此时：
- 没有任何参考目录能严格低于它（$b = 0$），**严格下尾秩恒为 0**（逢此必拒）；
- **包含下尾秩**则退化为结值占比 $p_{\mathrm{nat}}^- = \kappa = e / m$，只要结值占比超过 $\alpha$ 就永远不拒！

实测结果极其极端：在均匀 $\lambda = 2$、512 目录的有效面板中，**91.7%** 的面板没有任何参考严格低于观测；在精确结值下，包含规则拒绝率为 **0.0%**，严格规则却高达 **91.7%**——而且 pyCSEP 的浮点算术还会凭空劈开部分代数平局，把严格规则的拒绝率从精确结值的 **91.7%** 拉扯成 **81.5%**（PDF §3, Table B.1, Table C.1）。

## 04 / 两大核心定理：比例极限（Theorem 1）与孤例缺失质量定律（Theorem 2）

理解了三种局部机理后，作者进一步建立了两个核心定理，分别回答「独立落点下原生检验最终会收敛到什么？」以及「面对真实聚集地震目录，如何**不增加一次模拟**就提前算出无效率？」。

### Theorem 1：原生检验的比例极限（独立落点）

当网格数 $J$ 与参考事件总数 $2K\lambda$ 按固定比例同时增长（$2K\lambda / J \to \nu \in (0, \infty)$），且网格权重分布 $\pi_J = \sum_j p_j \delta_{J p_j}$ 弱收敛到 $\pi$（有界集中 $\max_j J p_j \le C$）时，**Theorem 1** 将原生检验的渐近行为完全刻画为两个极简的随机变量 $S_{\mathrm{ref}}$ 与 $O$（PDF §3.1, App. B）：

- 对参考目录：每个事件所在的格子里「除了它自己之外」还有 $X_k \sim \mathrm{Poisson}(\nu Z_k)$ 个其他参考事件，因此该格总计数为 **$1 + X_k$**，参考极限得分为：

$$
S_{\mathrm{ref}} = \frac{1}{N} \sum_{k=1}^N \log(1 + X_k)
$$

- 对独立观测目标：每个事件所在格里的参考计数为 $Y_k \sim \mathrm{Poisson}(\nu Z'_k)$，没有那个 `+1`，且必须先剔除 $Y_k = 0$ 的空格，仅在 $\{Y_k \ge 1\}$ 上取平均得 $O$（若全为零则未定义）。

仅从 $\log(1 + X_k)$ 与 $\log Y_k \mid (Y_k \ge 1)$ 这一个 `+1` 与截断之差，Theorem 1 便同时推导出无效率极限 $\Pr(O\text{ undef.})$ 与有效拒绝率极限 $\Pr(G(O) < \alpha \mid O\text{ def.})$，在全部 32 个合成精确结值端点上（4 种规律 × 2 预算 × 无效率/包含/严格/中秩）与实测误差全部不超过 **1.1 个百分点**（PDF §3.1, Table B.1）。

![Theorem 1 比例极限预测与全部 32 个合成精确结值端点的对照散点图](assets/finiterank-figb1-limit-parity.png)

*原论文 Fig. B.1，PDF p. 20。横轴为 Theorem 1 比例极限预测值，纵轴为 10,000 面板合成实测值，覆盖无效率及包含/严格/中秩拒绝率共 32 个端点。阅读要点：全部 32 个点紧贴 $y = x$ 对角线，最大偏差仅 1.1 pp，证实了独立落点下原生检验的双重偏差（`+1` 样本内复用与 $Y_k \ge 1$ 条件截断）可被解析精准预测。*

### 为什么 Theorem 1 在真实地震上会失效？——转向 Theorem 2

真实地震存在强**目录内空间聚集（within-catalog clustering）**：一次主震会紧跟着在同一局部区域触发一串余震，同一份目录的多个事件高度相关，彻底违背了 Theorem 1 的条件独立落点假设。一旦存在聚集，独立落点代理公式会严重低估整目录无效率：
- 在受控 Neyman–Scott 聚集模拟（2,048 目录）中，独立代理预测无效率仅 **0.59%**，实测却高达 **23.46%**（相差近 40 倍）（PDF App. E.2, Table E.3）；
- 在细网格（$0.1^\circ$）神经 STPP（10,000 目录/天）上，独立代理预测 **2.79%**，而实测达 **6.40%**（PDF Abstract, Table E.3）。

为彻底摆脱独立落点假设，**Theorem 2（精确目录孤例缺失质量与无效率定律）** 换了一个绝妙的统计视角——**按「目录占格数」而非「事件计数」统计孤例**（PDF §3.1, App. B）。对于 $N \ge 2$ 份可交换目录，定义格 $j$ 被多少份目录占用：

$$
\begin{aligned}
O_j &= \sum_{i=1}^N \mathbf{1}\{c_{ij} > 0\}, \\
R_i &= \sum_{j:\,O_j = 1} c_{ij}
\end{aligned}
$$

直觉一目了然：当且仅当格 $j$ **只被第 $i$ 份目录单独占用（$O_j = 1$）** 时，把第 $i$ 份目录留出后，格 $j$ 才会在剩余的 $N - 1$ 份参考中彻底消失；因此 $R_i$ 精确等于留出第 $i$ 份目录时会丢失的事件数！与经典 Good–Turing 缺失质量估计（只针对单个独立抽样）不同，$O_j = 1$ 把整份聚集目录当作不可分割的交换单元，天然吸收了任意复杂的目录内余震聚集结构。

基于 $R_i$，仅用参考库自身（$M_{\mathrm{cat}} = 2K$ 份目录，空目录贡献置零）定义三个零填充估计量：平均丢失事件占比 $\widehat\rho_{\mathrm{cat}}$、整目录无效率 $\widehat\iota_{\mathrm{inv}}$、至少丢 1 个事件的目录占比 $\widehat\psi_{\mathrm{rem}}$：

记 $I_i = \mathbf{1}\{n_{c_i} > 0,\, R_i = n_{c_i}\}$ 表示第 $i$ 份目录全部事件均落入孤例格，则零填充整目录无效率估计量为：

$$
\widehat\iota_{\mathrm{inv}}(N) = \frac{1}{N} \sum_{i=1}^N I_i
$$

**Theorem 2 给出两大保证与明确边界**（PDF §3.1, App. B）：
1. **有限样本精确无偏与单调性（Part i）**：只要目录可交换，对任意预算 $M_{\mathrm{cat}}$，零填充估计量的期望**精确等于**留出目标面对 $M_{\mathrm{cat}} - 1$ 份参考时的真实指标：

$$
\mathbb{E}\bigl[\widehat\iota_{\mathrm{inv}}(M_{\mathrm{cat}})\bigr] = I_{M_{\mathrm{cat}} - 1}
$$

对平均丢失占比 $\rho_{M_{\mathrm{cat}}-1}$ 与单事件丢失率 $\psi_{M_{\mathrm{cat}}-1}$ 同样精确成立。同时，在耦合增长下无效率单调不增：$I_{M_{\mathrm{cat}}} \le I_{M_{\mathrm{cat}}-1}$。若改算非空条件比率插件 $\widehat\iota_{\mathrm{inv}}^+$，在 i.i.d. 目录下其期望偏差受 $2(1 - p_+)/(M_{\mathrm{cat}} p_+)$ 约束（$p_+$ 为非空概率）。
2. **与网格总数 $J$ 和聚集结构无关的方差上界（Part ii）**：在 **i.i.d. 目录**下（作者在附录 B 构造了反例证明仅凭可交换性方差可大至 $1/4$），替换单份目录 $c_i \to c'_i$ 至多改变 $1 + \max(|B(c_i)|, |B(c'_i)|)$ 个目录的孤例状态（$B(c)$ 为目录 $c$ 实际占据的格子集合），由 Efron–Stein / 有界差分推出方差按 $O(1/M_{\mathrm{cat}})$ 衰减，显式表达式中**不出现网格总数 $J$，也不依赖目录内聚集程度**。作者也诚实指出：最坏情况有界支集（$|B(c)| \le d$）McDiarmid 尾界在常规库规模下较保守（例如 $M_{\mathrm{cat}} = 512, d = 1, \varepsilon = 0.05$ 时上界 $2e^{-0.64} > 1$），因此论文同时以 16 组合成库与 6 组真实地震库给出经验跨库误差验证（Table E.3, Table E.4）。

![Theorem 2 仅凭参考库的孤例诊断预测与留出实测缺失质量/无效率对照图](assets/finiterank-fige1-shape-prediction.png)

*原论文 Fig. E.1，PDF p. 33。展示基于参考库孤例 $O_j=1$ 的预测值与独立留出实测值在合成、ETAS、SMASH 与细网格神经 STPP 上的对应关系。阅读要点：无论是 2007 年 1 月 1 日的 SMASH 聚集目录（45.40% vs 47.44%）还是细网格 STPP（5.77% vs 6.40%），Theorem 2 无需额外仿真即紧贴对角线，彻底解决了独立落点代理（2.79%）的系统性漏报。*

<details class="reading-detail">
<summary>展开查看：Theorem 2 证明核心步骤与「空目录零填充 vs. 非空条件比率」细节（PDF App. B, Table E.4）</summary>

### Part (i) 仅靠可交换性获得有限样本精确无偏的证明路径

取 $N = M_{\mathrm{cat}}$ 份可交换目录 $(c_1, \dots, c_N)$，把第 $N$ 份视作「留出目标」，前 $N - 1$ 份视作预算为 $M_{\mathrm{cat}} - 1$ 的参考库。对任意非负权重函数 $w(n)$（且 $w(0) = 0$），由可交换对称性，第 $i$ 份目录与第 $N$ 份目录同分布，对全部 $i$ 均有 $\mathbb{E}[w(n_{c_i}) R_i] = \mathbb{E}[w(n_N) R_N]$。对 $i = 1, \dots, N$ 取平均立得：

$$
\begin{aligned}
\mathbb{E}[w(n_N) R_N]
&= \frac{1}{N} \sum_{i=1}^N \mathbb{E}[w(n_{c_i}) R_i]
\end{aligned}
$$

由于 $R_N$ 恰好是第 $N$ 份目录落在前 $N - 1$ 份全零格里的事件数，代入对应的指示函数 $w$ 便一步证完三项精确无偏性。

### 非空条件比率的微小偏差界与 Table E.4 核验

实际报告常关心「条件于目录非空」的比率插件 $\widehat\iota_{\mathrm{inv}}^+$：

记 $P_i = \mathbf{1}\{n_{c_i} > 0\}$ 表示目录非空，则条件于非空的比率插件为：

$$
\widehat\iota_{\mathrm{inv}}^+ = \frac{\sum_{i=1}^N I_i}{\sum_{i=1}^N P_i}
$$

它是两个随机变量之比，故非精确有限样本无偏；在 i.i.d. 目录下，用二项分母矩展开可得偏差绝对值不超过 $2(1 - p_+)/(M_{\mathrm{cat}} p_+)$。在 **Table E.4**（PDF p. 34）中，作者并列检验了零填充无偏值与非空插件值：在细网格 STPP 上，零填充预测 `4.200%` vs 实测 `4.630%`（差 `-0.430 [-1.062, +0.184] pp`），非空预测 `5.771%` vs 实测 `6.403%`（差 `-0.632 [-1.548, +0.241] pp`），以及全部 16/16 组合成库，95% 配对自助区间全部覆盖 0。

</details>

## 05 / 有限样本校准修复：LOO / Split、精确三值规则与交互体验

基于 Proposition 1，论文构建了一套四步走、零第三方依赖的精确算术修复框架 `spatial_rank`（公开包名为 `finiterank` v0.3.0 [2](#ref-2)）。下面先用方法主路径梳理四个阶段的设计理由与代价：

```paper-path
{
  "title": "spatial_rank 四阶段有限样本审计与修复主路径",
  "intro": "从部署前支集诊断到最终三值精确判决，每一步都显式对应一个对称性或离散性约束。",
  "stages": [
    {
      "title": "阶段 1 · 部署前参考库自检",
      "role": "Thm. 2 预检",
      "action": "调用 catalog_singleton_diagnostics 扫描独立 pilot 参考库的目录孤例 O_j=1，估算缺失质量与无效率，并检查 Eq. (2) 私有槽位证书。",
      "why": "不看真实观测、不增模拟即可提前识别细网格支撑坍塌风险，避免事后陷入静默漏检。",
      "cost": "若用正式测试参考库本身来选网格会破坏可交换性（App. B 反例：5% 膨胀至 7.5%），必须使用预指定网格或独立 pilot 库。",
      "output": "预期无效率估计与网格可行性判断",
      "source": "PDF §3.1, §4, Fig. 2(a), Table 2, App. B"
    },
    {
      "title": "阶段 2 · 置换行对称打分",
      "role": "LOO / Split",
      "action": "将 2K 份参考与观测拼为增广面板 D，按 O(nnz) 留一更新计算平滑 LOO 对数得分（tau>0）或有界 LOO Brier 得分（tau=0）；连续/ML 场景用独立 Split + 逐点包装。",
      "why": "彻底消除参考样本的样本内复用优势，同时平滑项保留全部未采样事件，实现 0% 无效。",
      "cost": "平滑参数 tau 会轻微调节尾部灵敏度；LOO Brier 在混合计数下具有反向规模单调性（Prop. 5）。",
      "output": "面板上置换行对称（或独立逐点）得分向量",
      "source": "PDF §4, Fig. 2(a), App. G"
    },
    {
      "title": "阶段 3 · 计数条件或连续可行性分层",
      "role": "Prop. 4 & 6",
      "action": "针对固定事件数空间检验，采用精确计数 LOO 或 feasibility_hybrid_bins 构造连续可行性混合分层（阈值 s*=m_req+1）。",
      "why": "防止高计数与低计数目录混排导致的空间检验受计数偏移污染，同时在 N_pos>=s* 时彻底消除小分层弃权。",
      "cost": "跨阈值不保证嵌套，且合并层内会混入相邻计数，仅未合并高频孤立层保留严格纯计数偏移不变性。",
      "output": "目标所在分层 B 及层内有效参考数 m_B",
      "source": "PDF §4, Prop. 4–6, Table 2"
    },
    {
      "title": "阶段 4 · 精确有理数秩区间与三值规则",
      "role": "精确分数判决",
      "action": "以 Python 标准库 fractions.Fraction 在整数 (b, e, m) 上计算闭区间 [b/(m+1), (b+e+1)/(m+1)]，输出通过 / 拒绝 / 弃权及弃权归因，或单次独立 U 随机化 p(U)。",
      "why": "彻底消除浮点舍入劈裂平局（如 91.7%→81.5% 失真），诚实暴露样本量不足或结值跨界。",
      "cost": "确定性拒绝要求 m >= m_req（双尾 a=0.025 含边界需 39 份参考）；单格/均匀目录保证精确代数结值，一般多格对数得分采用 float64 整数比交叉核验。",
      "output": "确定三值判决、弃权归因与精确随机化 p(U)",
      "source": "PDF §4, Rem. 1, Fig. 2(b)-(c), App. G"
    }
  ]
}
```

![原生 S-检验与 spatial_rank 四步流程对比、三值秩区间几何与精确整数比判定规则](assets/finiterank-fig2-method-and-decision.png)

*原论文 Fig. 2，PDF p. 5。全篇最核心的方法总览图：(a) 左侧展示原生 pyCSEP 的不对称复用与事件删除链路，右侧展示 `spatial_rank` 的四步闭环（1. Thm. 2 参考库预检 → 2. 增广面板留一打分 → 3. Prop. 6 连续可行性分层 → 4. 精确有理数三值判定）；(b) 几何呈现下尾区间 $[L_-, H_-]$ 与上尾区间 $[L_+, H_+]$ 落入拒绝域、通过域或跨界弃权的三种状态；(c) 汇总严格（$< a$）与包含（$\le a$）单/双尾精确整数比判定表（附意大利 5019 日恰踩 $a=1/40$ 边界的真实案例）。*

### 核心评分公式、三值区间与选择协方差恒等式

在增广面板 $D = (c_1, \dots, c_{2K}, o)$ 上，记总计数向量 $T = \sum_{d \in D} d$、总事件数 $M_{\mathrm{tot}} = \sum_j T_j$。对任意待评目录 $d \in D$，留出 $d$ 后的平滑分布为：

$$
\tilde q_j^{(-d)} = \frac{T_j - d_j + \tau / J}{M_{\mathrm{tot}} - n_d + \tau}
$$

**Pooled LOO 对数得分**（$\tau > 0$）取 $d$ 中事件的平均对数平滑概率，稀疏矩阵只需 $O(\mathrm{nnz})$ 即可算完所有目录；**LOO Brier 得分**（$\tau = 0$，无需选平滑参数 $\tau$）在 $M_{\mathrm{tot}} > n_d$ 时用无平滑留出频率 $\hat q^{(-d)}$ 计算有界恰当评分规则：

$$
\begin{aligned}
S_{\mathrm{LOO}}(d)
&= n_d^{-1} \sum_{j:\,d_j > 0} d_j \log \tilde q_j^{(-d)}
\end{aligned}
$$

$$
\begin{aligned}
S_{\mathrm{Brier}}(d) &= \frac{2}{n_d} \sum_{j=1}^J d_j \hat q_j^{(-d)} \\
&\quad - \bigl\|\hat q^{(-d)}\bigr\|_2^2
\end{aligned}
$$

排序后，设层内 $m$ 个参考中有 $b$ 个严格低于目标、$e$ 个与目标平局。引入独立 $U \sim \mathrm{Unif}(0,1)$ [9](#ref-9)，连续随机化 $p$ 值为：

$$
p(U) = \frac{b + U(e + 1)}{m + 1}
$$

当 $U$ 走遍 $[0, 1]$，下尾 $p(U)$ 扫过闭区间 $[L_-, H_-]$，上尾 $1 - p(U)$ 扫过 $[L_+, H_+]$：

$$
\begin{aligned}
L_- &= \frac{b}{m + 1}, \\
H_- &= \frac{b + e + 1}{m + 1}
\end{aligned}
$$

在包含边界规则（$\le a$ 拒绝）下：
- 若 $H_- \le a$（双尾时或 $H_+ \le a$），无论 $U$ 取何值都拒绝 → **确定拒绝（REJECT）**；
- 若 $L_- > a$（双尾时且 $L_+ > a$），无论 $U$ 取何值都通过 → **确定通过（PASS）**；
- 否则区间跨过阈值 → **弃权（ABSTAIN）**，并精确归因为空分层（$m=0$）、分层过小（$m < m_{\mathrm{req}}$）或结值跨界。

**Remark 1（可行性下限）** 立刻给出确定拒绝所需的最小参考数：包含边界需 $m_{\mathrm{req}} = \max(1, \lceil 1/a \rceil - 1)$（故 $a = 0.025$ 双尾 5% 至少需 **39** 份参考，$a = 0.05$ 单尾至少需 **19** 份），严格边界需 $\max(1, \lfloor 1/a \rfloor)$（40 / 20 份）（PDF §4, Rem. 1）。回到第 02 章的 3 格 4 目录教学算例：$m = 3 < 19$，因此确定性三值规则诚实返回 `ABSTAIN (underpowered_stratum)`，不假装样本量足够；而若按随机化 $p(U) = U/4$ 检验，在全部 4 种等概率排列中仅最小项以 $0.05 / 0.25 = 0.20$ 概率拒绝，总拒绝率恰好为 $\frac{1}{4} \times 0.20 = 5\%$！

### 为什么「按有效样本筛选」必然扭曲校准？——选择协方差恒等式

即便基础检验在全总体上满足 $\Pr(A \mid G) = \alpha$，如果像原生 pyCSEP 那样只保留事件 $V$（如「未被判无效」，保留率 $v = \Pr(V \mid G) > 0$），则条件在保留集上的拒绝率满足恒等式（PDF §4）：

记筛前偏差 $\Delta_A = \Pr(A \mid G) - \alpha$、筛选协方差 $C_{AV}$：

$$
C_{AV} = \operatorname{Cov}(\mathbf{1}_A, \mathbf{1}_V \mid G)
$$

则条件拒绝率偏差为：

$$
\Pr(A \mid V, G) - \alpha = \Delta_A + \frac{C_{AV}}{v}
$$

这个极简公式直击全篇灵魂：只要「被拒绝（$A$）」与「被保留（$V$）」存在负相关——也就是说，容易被拒绝的异常或稀疏目标恰好更容易变成无效——协方差项就严格为负，硬生生把有效集上的拒绝率往下拽！

### 关键实操警示：用正式参考库选网格会把 5% 拉偏到 7.5%

既然 Theorem 2 能从参考库提前诊断无效率，读者自然会问：能不能直接拿正式测试用的参考库算完诊断再选粗/细网格？**不行！** 作者在 Section 4 与附录 B 给出一个极简精确反例（PDF §4, App. B `app:adaptive`）：取 2 份参考与 1 份目标，每份独立从 2 个格子里均匀抽 1 个事件。如果按「两份参考同格就保留 2 格、否则合并为 1 格」的参考库自适应规则选网格，那么当两份参考同格且目标落在另一格（概率 $1/4$）时，目标成为唯一最低分（$p = U/3$，拒绝概率 $0.15$）；其余 $3/4$ 情形全平局（拒绝概率 $0.05$）。总零假设拒绝率变成 $(0.15 + 3 \times 0.05)/4 = 7.5\%$（名义 5% 膨胀 1.5 倍）！正确做法只有两条：① 预指定网格或用**独立 pilot 库**选网格（且需注意 pilot 规模匹配测试预算）；② 仅针对置换行对称 LOO，采用对**增广面板（参考+观测）整体置换不变**的网格规则（可保 5% 校准，但不适用于原生或 Split）。

```paper-lab
{
  "file": "assets/finiterank-lab-rank-interval.html",
  "title": "动手验证：精确有理数三值秩区间与边界跳变实验台",
  "task": "点击预设按钮或在输入框调整 (m, b, e, a)，切换「包含边界」复选框，最后可随时点击「重置为教学默认值」。",
  "observation": "重点对比预设 1 与 2（意大利 5019 日案例：m=39, b=0, e=0, a=1/40）：精确区间 [0, 1/40] 在含边界规则下确定拒绝，取消勾选变为严格规则后立刻跳变为边界弃权；再查看 Bayliss SRMSNK 预设（m=10000, b=627）如何由原生 0.0358 拒绝翻转为 [0.0627, 0.0628] 通过。",
  "takeaway": "三值规则用精确整数分数显式暴露了临界样本量（m_req=39/40）与结值跨界风险，避免了浮点舍入悄悄改变判决。默认教学值与结论均已在上方正文给出，无需脚本亦可完整阅读。",
  "source": "基于 PDF §4, Rem. 1, Fig. 2(b)-(c) 与 App. E (Bayliss) 规则构建的教学计算器，非实测数据",
  "height": 580
}
```

## 06 / 计数条件化、Brier 反向单调性与连续可行性分层（Prop. 4–6）

解决了 Mode I（复用）与 Mode II（删除）后，混池排名（Pooled LOO）仍潜伏着一个微妙的统计陷阱：**把不同事件数 $n_c$ 的目录放在一起排秩，会使「空间检验」偷偷混入「事件总数检验」**（PDF §4, §6）。

论文在 512 目录加州 ETAS 预报上给出了触目惊心的拆解：表面上混池对称拒绝率为完美的 **4.9%**，但按目标事件数 $n_o$ 拆开后，它实际上是 **$n_o = 1$ 拒绝 25.4%（分母 892）、$n_o = 2$ 拒绝 3.3%（分母 1,041）、$n_o \ge 3$ 仅拒绝 1.4%（分母 4,637）** 的极端不均混合（PDF §6, Table D.2）！低计数目录被过度拒绝，而高活跃地震日（$n_o \ge 3$）的空间错配反而更难被发现。

### Proposition 5：LOO Brier 的反向规模单调性

更隐蔽的是，改用无需调 $\tau$ 的有界 **LOO Brier 得分**并不能自动摆脱计数耦合，反而呈现出**与 LOO 对数得分方向相反**的规模单调性！**Proposition 5** 证明：对于无重叠、每格至多 1 事件的目录 $d$（$d_j \in \{0, 1\}$ 且 $T_j = d_j$），记 $S_2 = \sum_j T_j^2$，其留一 Brier 得分为（PDF §4, App. B）：

$$
S_{\mathrm{Brier}}(d) = -\frac{S_2 - n_d}{(M_{\mathrm{tot}} - n_d)^2}
$$

随着目录大小 $n_d$ 增大，分母 $(M_{\mathrm{tot}} - n_d)^2$ 缩小得比分子更快，导致 $S_{\mathrm{Brier}}(d)$ **随 $n_d$ 严格递减**（高计数零重叠目录反而得更低分，与 LOO 对数得分随 $n_d$ 变化方向相反）！后果在合成实验中立竿见影：空间分布完全正确、仅仅把平均事件数从 $\lambda = 2$ 改为 $\lambda = 4$（纯计数偏移），混池 LOO Brier 的误拒率便飙升至 **21.45%**（PDF §5, Table C.3）。

### Proposition 4 与 Proposition 6：从精确计数分层到连续可行性混合分层

- **精确计数分层（Prop. 4）**：只在与观测相同事件数 $n_o$ 的参考目录子集内排秩，只要同计数层满足条件可交换性且 $m_n \ge 1$，即可在每一个计数层精确实现 $p \sim \mathrm{Unif}(0,1)$。上述纯计数偏移下，精确计数 Brier 立刻回归校准的 **5.25%**（PDF §5）。但代价同样惨重：在 512 目录的真实聚集地震上，许多高计数层只有寥寥数份同计数参考，导致精确计数三值检验在加州空间偏移上高达 **54.87%** 被迫弃权（PDF §6, Table 3）。
- **连续可行性混合分层（Prop. 6，`feasibility_hybrid_bins`）**：为在不丢失确定性拒绝能力的前提下尽量隔离计数偏移，作者提出一种确定性连续合并启发式算法（PDF §4, Prop. 6）：
  1. 设定单层最小容量 $s^* = m_{\mathrm{req}} + 1$（将非空目标计入正计数多重集 $\mathcal{M}$，总非空数 $N_{\mathrm{pos}} = |\mathcal{M}|$）；若 $N_{\mathrm{pos}} < s^*$ 则全池合并；
  2. 否则将频次 $\mu(n) \ge s^*$ 的高频计数标为**锚点（anchors）**；
  3. 对排序后的每段极大非锚点连续区间，**从大计数向小计数扫描**，累积频次一达到 $s^*$ 即封箱，余数并入同段相邻箱；若整段不足 $s^*$，则按最近计数距离将各计数分别归入两侧最近的边界锚点（距离相等时向下归并）。

**作者对 Prop. 6 边界的诚实限定（值得特别注意）**：
- **保什么**：只要 $N_{\mathrm{pos}} \ge s^*$，每个分箱必然连续（彻底消除了此前非连续分层在单峰泊松压力测试中 52%–79% 的跨峰跳跃）且保证 $m_{\mathcal{B}} \ge m_{\mathrm{req}}$，将**小分层弃权降至 0.00%**；同时保持联合置换可交换性下的随机化均匀校准。
- **不保什么**：① 改变显著性水平 $a$ 会改变 $s^*$ 和分箱边界，因此**拒绝集跨阈值不保证嵌套**（附录 B 给了显式反例）；② 在纯计数偏移下，**只有未吸收任何邻格的孤立高频锚点层保留严格逐计数校准**，而吸收了邻格的锚点合并层与不足合并层仍会混合计数——在合成 $\lambda: 2 \to 4$ 的 2,000 面板测试中，三类层的 Brier 拒绝率分别为孤立层 `5.74%`（U 积分 `4.93%`）、锚点合并层 `11.89%`、不足合并层 `13.32%`，整体为 `8.55%`（U 积分 `7.96%`），显著优于固定混合 $m_{\min}=100$ 的 `14.80%` 与混池 `21.45%`，但并非 0 漂移（PDF §5, Table C.4）。

## 07 / 合成控制实验：零假设校准、功效对比与计数偏移隔离

在已知真值的合成基准（92k 主面板 + 40k $\tau$/分辨率灵敏度面板，加州 RELM 7,682 格）上，本文验证了四组清晰结论（PDF §5, App. C, Tables C.1–C.4）：

1. **16 格联合校准门禁全绿**：在 4 种正确模型（均匀/热点 × $\lambda \in \{2, 20\}$）× 2 种预算（512 / 10,000）的 10,000 同面板对照中，原生 pyCSEP 在 512 目录出现 **68.8% 误拒**（均匀 $\lambda = 20$）与 **74.0% 无效**（均匀 $\lambda = 2$）；平滑复用（Reuse $A$ / $A \cup B$）甚至飙至 **95.8%–100.0%** 误拒；而 **Split**（4.75%–5.18%）与 **对称 LOO**（4.72%–5.20%）全部通过预设 16 格同时校准门禁且 **0.0% 无效**（Table C.1）。
2. **LOO 相比 Split 保留双倍样本功效且对 $\tau$ 稳健**：在 $0.8 \to 0.4$ 热点偏移上，Split 因把参考库对半拆分，在 $\tau = 1$ 时随目录数从 512 增至 10k 竟出现背景空格尾部变宽导致功效反降（`95.5% → 92.0%`，调高 $\tau = 100$ 恢复至 `96.6%`），而对称 LOO 始终稳定在 **`97.9%–98.0%`**。全部 128 个 $\tau \in \{0.01, \dots, 100\}$ × 分辨率（$0.2^\circ / 0.5^\circ / 1^\circ$）Bonferroni 校准区间均通过，将网格粗化至 $0.5^\circ$ 可把稀疏（$\lambda = 2, 512$）偏移检出率提升 3 倍（`24.6%–25.8%` vs `7.5%–8.8%`）（PDF App. C.2）。
3. **逼近 Neyman–Pearson 理论天花板**：在 $\lambda = 2$ 热点偏移下，已知真实分布的精确 Neyman–Pearson 理论最优功效为 **36.8%**（逐计数条件最优 **34.3%**）；仅凭参考库合并计数所能达到的有限样本上限在 512 / 10k 目录分别为 **17.4% / 36.9%**，而按事件数分箱的 LOO（$\tau = J, m_{\min}=100$）达到 **12.7% / 33.9%**，大幅领先混池的 `7.7% / 24.4%`（Holm $p \le 1.2 \times 10^{-6}$）（PDF App. C.3）。
4. **Brier 提升稀疏空间检出，但必须分层防计数偏移**：512 目录下，LOO Brier 将稀疏空间偏移功效从 LOO 对数的 **8.15%** 翻倍至 **17.55%**；但面对 $\lambda: 2 \to 4$ 纯计数偏移，混池 Brier 误拒飙至 **21.45%**，经精确计数分层压回 **5.25%**，连续 Prop. 6 分层压至 **8.55%**（PDF §5）。

```paper-chart
{
  "type": "paired",
  "title": "合成同面板零假设校准对比：原生 pyCSEP vs. 对称 LOO（名义 5%，10,000 面板/行）",
  "subtitle": "有效样本 5% 下尾拒绝率（%）；对称 LOO 在全部 8 组均实现 0% 无效并落入校准区间",
  "origin": "依据原论文 Table C.1 重绘（PDF p. 21）",
  "source": "PDF §5, Table C.1 (tab:null)",
  "note": "注：Uniform λ=2 (512) 行原生 0.0% 伴随 74.0% 整目录无效；Hotspot λ=2 (512) 伴随 24.9% 无效。对称 LOO 在 8 组中无效率均为 0.0%。",
  "rows": [
    { "label": "Unif λ=2 (512)", "before": 0.0, "after": 5.14 },
    { "label": "Unif λ=2 (10k)", "before": 17.2, "after": 4.73 },
    { "label": "Hot λ=2 (512)", "before": 0.2, "after": 5.01 },
    { "label": "Hot λ=2 (10k)", "before": 3.1, "after": 5.06 },
    { "label": "Unif λ=20 (512)", "before": 68.8, "after": 5.20 },
    { "label": "Unif λ=20 (10k)", "before": 22.2, "after": 5.08 },
    { "label": "Hot λ=20 (512)", "before": 0.2, "after": 4.72 },
    { "label": "Hot λ=20 (10k)", "before": 7.1, "after": 5.00 }
  ]
}
```

## 08 / 真实地震目录分层覆盖权衡：加州 280 天与意大利前瞻留出

走出理想合成模型，第 6 节与附录 D 在真实聚集余震目录（**加州 280 天 ETAS 四叉树 1,675 次留出检验**与**意大利 168 天 / 196 天按时间前瞻留出 896 次检验**，512 目录/天，双尾 $a = 0.025$ 含边界）上检验了各种分层规则的真实得失（PDF §6, Fig. 3, Table 3, Tables D.1–D.6）。

![22 组真实与合成库上的 Theorem 2 缺失质量拟合及加州/意大利四叉树覆盖—检出帕累托前沿](assets/finiterank-fig3-clustered-missing-mass.png)

*原论文 Fig. 3，PDF p. 7。左图 (a) 跨 6 组野外地震库与 16 组合成库比较 Theorem 2 孤例估计（实心点）与独立落点代理（空心圆）对留出无效率的预测精度，竖直虚线直观标出独立代理在聚集数据上的巨幅低估；右图 (b) 展示加州与意大利四叉树 0.35° 空间偏移上四种分层策略在「三值覆盖率（横轴）」与「活跃日 $n_o \ge 3$ 检出率（纵轴）」上的权衡，可见连续 Prop. 6 较精确计数大幅右移并消除小分层弃权，但固定混合 $m_{\min}=100$ 在这两个轴上进一步领先。*

| 策略（双尾 2.5%） | 零 / 偏移拒 (%) | 弃权与关键对比 |
| --- | --- | --- |
| 意 196d 预注册匹配 | 7.53/4.87 · 12.75/10.11 | 差 **-2.64 pp**（未达 +5） |
| 意 196d 名义阈值 | 5.61/4.81 · 9.11/10.91 | 差 +1.81 pp（跨零） |
| 意 196d 连续 Prop. 6 | 4.92/0.89 · 11.62/3.68 | 三值弃 23.3%；小层 **0%** |
| 加州 280d 三值(池/精) | 2.93/1.79 · 23.22/19.88 | 弃 12.5% / 54.9% |
| 加州 280d Prop. 6 | 2.81 · 34.81 | 弃 38.5%；活跃 **49.17%** |

### 必须正视的负面与非决定性实证结果

本文在科学诚实度上极为克制，没有回避计数分层在真实野外前瞻检验中的局限（PDF §6, §9, Tables D.4–D.5）：
1. **预注册意大利前瞻对比未达目标**：在 196 天意大利四叉树留出集上，预注册的匹配阈值对比（精确计数减混池）仅为 **`-2.64 [-7.54, +2.76] pp`**，不仅未达到预定的 `+5.0 pp` 目标，95% 区间甚至整体排除了 `+5.0 pp`！根因在于校准集拟合出的阈值在留出集上遗留了 `2.66 pp` 的零假设落差（混池留出零假设达 `7.53%`，精确计数仅 `4.87%`）。作者随后做了**显式标注为事后（post hoc）**的先知等零假设校验（在留出集强制把两者真实零假设对齐到 `5.0%`），符号翻转为 `+2.86 [+0.47, +5.22] pp`（18 周重拟合自助区间），证明操作点高度敏感，但并未将其改写为预注册成功。更早的 168 天意大利 $0.5^\circ$ 前瞻对照同样跨零（`+3.13 [-0.80, +9.84] pp`）。
2. **连续 Prop. 6 并不在覆盖—检出两轴上帕累托支配固定混合（$m_{\min}=100$）**：在加州 280 天四叉树上，连续 Prop. 6 消除了小分层弃权并把纯计数上移误拒压在 `5.38%`（对数）/ `4.65%`（Brier），但固定混合 $m_{\min}=100$ 在放弃连续性的同时获得了更高的偏移覆盖率与活跃日检出率（加州 **`70.8% / 60.49%`** vs 连续 Prop. 6 **`61.6% / 49.17%`**；意大利 **`78.2% / 10.23%`** vs **`76.7% / 8.91%`**），且加州纯计数上移误拒几乎持平（`5.39% / 4.78%`）。因此论文明确将 Prop. 6 定位为「消除小分层弃权的连续覆盖优先启发式」，而非万能最优方案。

<details class="reading-detail">
<summary>展开查看：加州 705 天 / 意大利 715 天长窗口已知错配 ETAS 扰动审计（PDF App. D.1, Table D.1）</summary>

在两套冻结扰动协议中（固定 10 份 ETAS 伪观测，修改长窗口参考库），对**过度扩散（over-diffuse）**替代模型（$0.2^\circ/0.5^\circ$ 散射、均匀化），所有下尾检验几乎都会漏检（3.6%–6.0%），上尾（$1 - p$）也仅弱检出（7.7%–13.6%）。而在 $0.2^\circ/0.5^\circ$ 空间平移与过集中（over-concentration）替代下，原生检验有 **29%–67%** 无效；若粗暴把无效算作拒绝，原生零假设误拒会膨胀至 9.7%（加州）和 25.6%（意大利），逐格规则甚至达 63.1%–66.5%。在事后对齐 5% 零假设水平下，对称修复在 $0.5^\circ$ 平移上获得 **1.2–1.6 倍**功效增益，在过集中上获得 **2.7–3.2 倍**增益。

</details>

## 09 / 万级目录基准审计：ETAS 隐藏翻转、SMASH、神经 STPP 与 inlabru

一个常见疑问是：「512 份参考太少了，如果把参考库扩大到基准常用的 **10,000 份目录/天**，问题是不是就自然消失了？」第 7 节与附录 E 用四个不同模型家族的万级基准审计给出了明确否定答案（PDF §7, Table 4, App. E）：

### 1. 加州 10k ETAS（EarthquakeNPP，105 天、980 个非空目标）

- **总通过数相近掩盖 64 次反向翻转**：按 EarthquakeNPP 双尾规则（$0.05 \le p_{\mathrm{nat}}^- \le 0.95$），原生通过 874 例、对称 LOO（$\tau = 1$）通过 876 例，看似几乎无差异；但 969 个联合有效配对中出现 **64 次截然相反的判决**（31 例仅原生通过、33 例仅 LOO 通过；积分结值期望分歧 `64.07` 例），11 例无效为共同未通过。甚至在两个都已校准的方法之间，LOO 对数与 LOO Brier 也存在 **79 例**分歧（PDF §7, Table 4A, Table E.2）。
- **删除子集内的剧烈对比**：在 5% 下尾检验中，原生在 969 个有效目标上仅拒 42 例；若对复用拟合加平滑保留全部事件，拒绝数暴涨至 126/980——净增的 **84 次拒绝全部集中在发生过原生事件删除的 130 例目标中**；而对称 LOO 校准拒绝 57/980（PDF §7, Table E.1）。

### 2. 配对 10k SMASH–ETAS 与 Bayliss 等人（2022）五年期 `inlabru` 存档回放

- **SMASH 聚集目录支持损失**：在 2007 年 1 月 1 日的 512 目录 SMASH 预报上，库内留一失支率达 **45.40%**（$222/489$），随机重分配期望为 **44.38%**，独立留出达 **47.44%**（$473/997$）。在 10k 配对加州 SMASH–ETAS 审计中（9 个完成日；第 2793 天因 SMASH 超时排除，样本量 $G = 9$ 较小），预注册 RELM Split 给出 SMASH 减 ETAS `-9.83 [-15.96, -3.66] pp`；真实日 9 天结果保持描述性报告，且因上游 SMASH 无开源许可，论文严格不二次分发其源码、权重或原始目录（PDF §7.1, Table E.5 Panel A, App. G）。
- **独立第三方 `inlabru` 存档回放（18 个模型—窗口单元）** [6](#ref-6)：在加州 RELM 网格（$M \ge 4.95$，10,000 目录/库，三个五年窗口 2006–2021）上，原生 pyCSEP 给出 **12/18 通过、6/18 拒绝**；改用混池对称 LOO 后变为 **13/18 通过、5/18 拒绝**（0 弃权），唯一翻转是 `SRMSNK` 在 2011–2016 窗口由原生 `p = 0.0358`（拒绝）变为对称区间 **`[0.06269, 0.06279]`**（通过）。若改用精确计数 LOO，则在 $n_o = 12$ 的三个模型上出现空分层导致 **3 次弃权**（12 通过 / 3 拒绝 / 3 弃权），另有 3 个单元的同计数层仅含 5、6、12 份参考，根本达不到 5% 确定拒绝门槛（PDF App. E `bayliss_appendix.tex`, Table E.7）。

### 3. 开源 MIT 神经 STPP 双网格审计与 Equation (2) 私有槽位分离证书

为什么细化网格会让原生无效率恰好精准吞掉校准拒绝？作者用 **Equation (2)** 给出了确定性代数证明（PDF §7.1, App. B `app:selection`）。称一个目录为**私有目录（private catalog）**，如果它的每一个事件都落在孤例格（与面板内任何其他目录不共享占格）——这恰好等价于它在原生检验中返回无效。对含 $r \ge 2$ 个非空槽位、$k$ 个私有槽位、总事件数 $M_{\mathrm{tot}}$、最大目录规模 $s_{\max} = \max_d n_d$ 的面板，只要满足：

记规模基线跨度 $B_0$，只要满足下面分离条件：

$$
B_0 = \log\!\left(\frac{M_{\mathrm{tot}} + \tau}{M_{\mathrm{tot}} - s_{\max} + \tau}\right)
$$

$$
\frac{\log(1 + J / \tau)}{s_{\max}} > B_0
$$

那么在平滑 LOO 对数评分下，**每一个私有目录的得分必然严格低于每一个非私有目录**！于是私有目录被死死锁死在排名最底部的 $k / r$ 比例槽位里。结合可交换性立得：

$$
\begin{aligned}
\Pr(A \cap I) &= \min\!\left(\alpha,\, \frac{k}{r}\right), \\
\Pr(A \mid I^c) &= \frac{(\alpha - k/r)_+}{1 - k/r}
\end{aligned}
$$

这意味着一旦私有目录占比 $k / r$ 达到或超过 $\alpha = 5\%$，保留集 $I^c$（原生有效样本）上的下尾拒绝概率直接归零！论文用精确整数算术核验了开源 MIT 神经 STPP（27 天、10,000 目录/天、原始拟合与归一化 $-2\log\sigma$ 重拟合、$0.5^\circ$ 与 $0.1^\circ$ 双网格，共 **15,960** 次检验），**100% 满足 Equation (2)**，且新旧实现跨越 **119,006,348** 个比较得分达成零双尾判决差异（PDF §7.1, Table E.4, App. E.3）：

- **零假设坍塌**：$0.1^\circ$ 细网格上，250/3,988（6.27% 汇总；6.40% 日均）目标变为原生无效，吸走混池 LOO **207/216** 次拒绝（归一化重拟合为 **197/208**），令原生有效拒绝率暴跌至 **0.78%（29/3,738）**；混池 LOO 为 **5.42%**（216/3,988），Split 为 **5.02%**（浮点 200/3,988；精确整数排序 199/3,988 = **4.99%**，PDF App. E.3 透明交代了第 196 日的 1 例浮点结值差异）。
- **精确计数 LOO 仍逃不掉 58.7% 损失**：即便事后改用严格精确计数 LOO 消除混池孤例偏置，无效率依然吞掉 **58.7%** 的预期 5% 下尾拒绝（$n_o = 1$ 达 100.0%，$n_o = 2$ 达 69.8%，$n_o \ge 3$ 达 13.3%）。
- **仅凭参考库的确定性红旗证书**：在有 $s$ 个私有参考、$b$ 个非空参考的库上，只要 $(s - n)/(b + 1) > 0.05$，尺寸为 $n$ 的有效目标在混池 LOO 下就**绝对不可能**触发下尾拒绝——该条件在细网格 27 天中 25 个日均无效率 $\ge 5\%$ 的日期上对 $n \le 2$ 全部触发，解释了这 25 天里 **100%（199/199）** 混池 LOO 拒绝被剔除的现象。
- **真实功效代价（事后对照，6,570 加州 / 5,794 意大利已知错配 ETAS）**：在精确计数 LOO 上**仅施加原生有效性掩码**并在有效集重调阈值对齐 5.0% 真实零假设，16 个错配单元中有 **15 个出现严重功效损失（`-3.6` 至 `-65.6 pp`）**——例如加州 RELM 独立历史过集中从 **86.8% 跌至 40.8%（`-46.0 pp`）**，意大利 INGV 从 **84.1% 跌至 18.5%（`-65.6 pp`）**；仅 1 个低无效单元（11.0% 无效的意大利四叉树 `shift 0.2`）为 `+2.2 pp`（PDF §7.1, App. E.3）。

## 10 / 跨域迁移：PyOD 3.6.9 批耦合与 160 模型神经 SBI / 离散零分布 SBC

如果秩对称只是地震学独有的毛病，论文的影响力就有限。第 8 节与附录 F 证明：**同一条秩对称判据在通用机器学习的两大高频评测场景中同样触发了真实库缺陷与方法学失真**（PDF §8, Fig. 4, Table 5, Tables F.1–F.5）。

先看 Mode I 在连续 ML 密度估计上的直接复现：在 Digits PCA-KDE（$d = 20, K = 128$）基准上，复用参考集拟合核密度会把 5% 零假设拒绝率拉爆至 **99.9%**（Reuse $A$）与 **99.4%**（Reuse $A \cup B$），而独立 Split 为 **4.3%**、对称 LOO 为 **5.0%**（PDF §8, Table F.1）。随后重点解剖两类更隐蔽的 **Mode III** 管道破坏：

![PyOD 3.6.9 六上下文批不变性翻转拆解、160 模型神经 SBI LOO KDE 与离散零分布 Talts SBC](assets/finiterank-fig4-ml-ecosystem.png)

*原论文 Fig. 4，PDF p. 9。(a) PyOD 3.6.9（150 次拟合）上三种检测器在组成替换、精确 $2\times$ 查询复制与 50% 混合减半下的异常判决翻转率，以及逐点包装器（PW）的 0.0% 翻转对比；(b) 5-seed 80 MDN 与 80 RQ-NSF（84 万次评估）在匹配神经零假设、真实留出、先验偏移与跨标准化臂上的 LOO KDE 5% 下尾拒绝率；(c) 严格秩人口 Talts SBC 中等权箱（红）与精确离散零分布权重（蓝）在不同参考预算下的卡方统计量对比（虚线 $\chi^2_{9,0.95}=16.92$，点线 $\chi^2_{27,0.95}=40.11$）。*

### Mode IIIa：PyOD 3.6.9 查询批耦合与精确 $2\times$ 行复制机制拆解

在早期 PyOD 2.0.5 审计中，作者发现了 `DIF`（Deep Isolation Forest）存在**拟合时双重缩放**与**查询批标准化耦合**两个缺陷（Table F.2）。上游 **PyOD 3.6.9** 修复了拟合时双重缩放（本文在 50/50 次 `DIF` 拟合上精确复核通过），但**查询批耦合依然全面存在**！

作者在 5 个公开表格数据集（Landsat 36D、Shuttle 8D、Bike Sharing 12D、Breast Cancer 30D、Digits 58–61D；其中 Shuttle 复用官方单次划分并变换种子与互不相交查询块）× 10 划分 × 3 检测器（`DIF`、`ECOD`、`COPOD`）= **150 次拟合**上，固定 4,450 个正常锚点与 4,350 个异常锚点，以 5% 上尾 `split_rank` 检验构造了极其精巧的 6 上下文对照（PDF §8, Table 5A, Table F.4）：

1. **等大同伴替换（`pure_eq` vs `mixed_eq`）**：只把同一查询批里的同伴样本换成正常/异常点，所有原始锚点得分 100% 发生漂移（$> 10^{-10}$），翻转了 **320/70/95** 个正常锚点（7.19% / 1.57% / 2.13%）与 **757（17.40%）`DIF`、173（3.98%）`ECOD`、322（7.40%）`COPOD`** 个异常锚点！
2. **精确 $2\times$ 行复制对照（`half_pure` vs `dup2x_half`）——手术刀式机理分离**：把查询批的每一行完全复制一份，经验分布纹丝不动、仅样本数翻倍。结果：
   - **`DIF` 发生 `0/4,350`（0.00%）得分漂移**：因为 `DIF` 的 `StandardScaler` 严格只作用在查询批上，行复制不改变均值和方差；
   - **`ECOD` 翻转 `173/4,350`（3.98%），`COPOD` 翻转 `254/4,350`（5.84%），且全部 4,350 个得分均偏移**：因为它们的 `decision_function` 把训练集与查询集**拼接**起来算经验 CDF，查询行数翻倍改变了拼接分布中「查询/训练」混合权重与尾部计数分母！
3. **逐点包装器清零翻转，但「不变性 $\neq$ 检出功效」**：用固定拟合参数的逐点包装器（`ecod_single_point_scores`、`copod_single_point_scores` 与 `DIF` 固定标准化）后，全部 6 种上下文实现 **`0/4,450` 正常与 `0/4,350` 异常翻转**（`DIF` $\max|\Delta| \le 3.33 \times 10^{-16}$，`ECOD`/`COPOD` 为精确 `0`），将 5% 异常检出率稳定在 `42.34% / 35.03% / 37.36%`。但作者同时点出关键反例：在 Bike Sharing 上，逐点 `DIF` 的异常检出率仅 **`0.10%`（1/1,000）**——修复秩对称只能消除评测伪影，不能替一个本身缺乏区分度的检测器凭空变出功效！

```paper-chart
{
  "type": "paired",
  "title": "PyOD 3.6.9 异常锚点判决翻转率：原始查询批替换 vs. 逐点包装器（4,350 异常锚点）",
  "subtitle": "等批同伴组成替换（2n swap）下的 5% 上尾 split_rank 判决翻转率（%）",
  "origin": "依据原论文 Table 5A 与 Table F.4 Panel B 重绘（PDF p. 8, p. 43）",
  "source": "PDF §8, Fig. 4(a), Table 5A, Table F.4",
  "note": "注：5 队列 × 10 划分 × 3 检测器共 150 次拟合；逐点包装器在全部 6 种查询上下文中翻转率均为 0.00%，但 Bike Sharing 上逐点 DIF 检出率仅 0.10%（不变性不等于高功效）。",
  "rows": [
    { "label": "DIF (同伴替换)", "before": 17.40, "after": 0.00 },
    { "label": "ECOD (同伴替换)", "before": 3.98, "after": 0.00 },
    { "label": "COPOD (同伴替换)", "before": 7.40, "after": 0.00 },
    { "label": "ECOD (2x 复制)", "before": 3.98, "after": 0.00 },
    { "label": "COPOD (2x 复制)", "before": 5.84, "after": 0.00 }
  ]
}
```

### Mode IIIb：160 模型神经 SBI 与精确离散零分布 Talts SBC

在神经模拟推断（Neural Posterior Estimation, NPE）中，常见评测是用核密度留一排名或 **Talts 基于模拟的校准（SBC）** [8](#ref-8) 诊断神经后验 $q_\phi(\theta \mid x)$ 是否失准。作者在 4 个 `sbibm` 标准任务（Two Moons、SLCP、BernGLM 10D、Linear Gaussian 10D）上，用 5 个独立随机种子训练了 **80 个条件 MDN 与 80 个 4 层条件有理二次样条流（RQ-NSF）**，横跨 $2K \in \{64, 256, 1024\}$ 共计 **840,000 次配对评估**（PDF §8, Table 5B, Table F.3, Table F.5）：

1. **匹配神经零假设校验**：当测试样本从拟合模型自身抽取（$\theta^* \sim q_\phi(\cdot \mid x^*)$，恢复精确可交换性）时，LOO KDE 在两个家族上都完美命中 5% 名义水平——MDN **`5.05 ± 0.13%`**、RQ-NSF **`5.09 ± 0.09%`**。
2. **真实留出欠拒绝与跨标准化暴涨**：在真实模拟器留出对上，MDN 轻微欠拒绝（**`3.92 ± 0.12%`**，$-1.13$ pp，5/5 种子为负），而验证 NLL 更低的 RQ-NSF 回升至 **`4.67 ± 0.33%`**（作者诚实注明两家族同时改变了架构、学习率与步数预算，且 RQ-NSF 汇总方差比 `1.000` 实际掩盖了 Two Moons `0.962` 与 SLCP `1.022` 的正负相消）。在保持各自输入标准化时，将训练步数砍到 30% 只带来温和变化（`+0.03 / -0.79 pp`），先验偏移可被 5/5 稳定检出（`+5.34 / +4.15 pp`）；然而**只要互换名义与偏移模型的输入标准化均值/方差（网络权重完全不动）**，可交换性崩溃立刻导致拒绝率暴涨 **`+40.14 / +49.80 pp`（MDN）** 与 **`+43.24 / +44.78 pp`（RQ-NSF）**，完全碾压真正的模型错配信号！
3. **严格秩 Talts SBC 的离散零分布权重修复**：使用 $m = 2K \in \{64, 256, 1024\}$ 个后验样本计算严格第一坐标秩 $r \in \{0, \dots, m\}$ 并按 $\lfloor 10r/(m+1) \rfloor$ 分成 10 个直方图箱时，由于 $m + 1 \in \{65, 257, 1025\}$ **都不能被 10 整除**，10 个箱子天然容纳不同数量的整数秩（例如 $m+1 = 65$ 时一半箱宽为 6、一半箱宽为 7，相对差异超过 15%！）。若套用传统等权 $1/10$ 期望做皮尔逊 $\chi^2$ 检验，即使在**完全正确的匹配神经零假设**下，跨 3 个预算汇总的 $\chi^2_{27}$ 也会虚高至 **`129.75`（MDN）** 与 **`191.44`（RQ-NSF）**（远超 95% 阈值 40.11，导致严重假阳性报警）！仅把期望权重替换为精确离散无结值箱宽 $p_b = |\{r : \lfloor 10r/(m+1) \rfloor = b\}|/(m+1)$，零假设 $\chi^2_{27}$ 立刻恢复校准——MDN 降至 **`15.64`（$p = 0.959$）**，RQ-NSF 降至 **`37.37`（$p = 0.088$）**；同时精准隔离出 Two Moons / SLCP 留出失配（单峰任务 BernGLM / Lin. Gauss. $p > 0.52$），并完整保留先验偏移的巨大统计量 **`18,478.60 / 20,073.21`**（PDF §8, Table 5B, Table F.5, App. F.4 并给出了合并直方图协方差与 25 例 float32 结值重分配外括界）。

```paper-experiments
{
  "title": "全篇七大核心实验家族证据总览",
  "rows": [
    {
      "question": "正确零假设下原生与修复检验的校准及功效差距",
      "setup": "加州 7,682 格 RELM 合成（92k+40k 面板）；Uniform/Hotspot × λ∈{2,20} × 512/10k",
      "observation": "原生 512 目录误拒 68.8%（Uniform λ=20）或无效 74.0%（λ=2）；Split 与对称 LOO 16 格全过（4.72%–5.20%，0% 无效）；LOO 热点偏移 97.9%–98.0% 优于 Split 92.0%",
      "conclusion": "同时证实 Mode I 复用、Mode II 过滤与对称修复的有限样本精确校准及样本利用率优势",
      "source": "PDF §5, Fig. 1, Tables C.1–C.3"
    },
    {
      "question": "聚集余震目录上计数分层与混合分层的覆盖—检出权衡",
      "setup": "加州 280d（1,675 检验）与意大利 196d 前瞻（896 检验）四叉树，512 目录/天，双尾 a=0.025",
      "observation": "意大利预注册匹配对比 -2.64 [-7.54,+2.76] pp（未达 +5.0 pp 目标，因 2.66 pp 留出零假设差）；Prop. 6 消除小分层弃权（0.00%），但固定混合 m_min=100 覆盖/活跃检出更高（CA 70.8%/60.49% vs 61.6%/49.17%）",
      "conclusion": "分层增益受操作点与零假设匹配敏感性制约；Prop. 6 适合优先消除小分层弃权与保持连续性，但非覆盖—检出双轴最优",
      "source": "PDF §6, Fig. 3(b), Table 3, Tables D.4–D.6"
    },
    {
      "question": "10,000 目录基准规模下原生与对称 LOO 是否趋于一致",
      "setup": "加州 105 天 10k ETAS（980 非空）；Bayliss 18 单元 10k inlabru；配对 9 天 10k SMASH–ETAS",
      "observation": "10k ETAS 通过数 874 vs 876 却反向翻转 64/969 案（11 无效）；Bayliss 18 单元中 SRMSNK 2011–2016 由 0.0358 拒绝翻为 [0.0627,0.0628] 通过",
      "conclusion": "即使在万级参考预算下，汇总通过率接近仍可能掩盖大量逐案翻转与边缘判决改变",
      "source": "PDF §7, Table 4A, Tables E.1–E.2, E.5, E.7"
    },
    {
      "question": "细化网格下无效率如何吞噬校准拒绝并损害错配检出功效",
      "setup": "开源 MIT 神经 STPP（27 天 10k/天，0.5° vs 0.1°，3,988 非空）+ 事后掩码 ETAS（6,570 CA / 5,794 IT）",
      "observation": "细网格无效从 1 升至 250/3,988，吸走 207/216 混池 LOO 拒绝（原生有效拒绝跌至 0.78%），精确计数仍失 58.7%；Eq. (2) 15,960/15,960 成立；事后掩码抹掉 15/16 单元 3.6–65.6 pp 错配功效",
      "conclusion": "稀疏网格上的不对称支集删除并非无害缺失，而是定向抹除最可检出的低分异常与错配信号",
      "source": "PDF §7.1, Eq. (2), Table 4B, Table E.5B, App. E.3"
    },
    {
      "question": "Theorem 2 参考库孤例诊断能否无需额外仿真预测聚集无效率",
      "setup": "6 组野外地震库（ETAS/SMASH/STPP）+ 16 组合成库（均匀/Zipf × IID/Neyman–Scott，512 面板/组）",
      "observation": "细网格 STPP 预测 5.77% vs 实测 6.40%（独立代理仅 2.79%）；Neyman–Scott 2,048 预测 23.53% vs 23.46%（独立代理 0.59%）；全部 16/16 合成库与 STPP 双网格 95% 差值 CI 均覆盖 0",
      "conclusion": "按目录占格孤例 O_j=1 计数的有限样本无偏定律可在任意聚集结构下提前预警支集坍塌",
      "source": "PDF §3.1, Fig. 3(a), Fig. E.1, Tables E.3–E.4"
    },
    {
      "question": "PyOD 3.6.9 查询批耦合的精确机理与逐点修复效果",
      "setup": "5 数据集 × 10 划分 × 3 检测器（150 拟合，4,450 正常 / 4,350 异常，5% 上尾 split_rank，6 上下文）",
      "observation": "同伴替换翻转 DIF 17.40% / ECOD 3.98% / COPOD 7.40% 异常；精确 2× 复制分离出 DIF 0% vs ECOD 3.98% / COPOD 5.84%；逐点包装 6 上下文全 0 翻转，但 Bike DIF 检出仅 0.10%",
      "conclusion": "证实 DIF 仅标准化查询批而 ECOD/COPOD 拼接训练+查询 eCDF 导致混合权重漂移；不变性不能替代判别功效",
      "source": "PDF §8, Fig. 4(a), Table 5A, Table F.4"
    },
    {
      "question": "多架构神经 SBI 的跨标准化破坏与离散零分布 Talts SBC 修复",
      "setup": "80 MDN + 80 RQ-NSF，4 sbibm 任务 × 5 种子 × 3 预算（840k 评估），LOO KDE + 严格秩 SBC",
      "observation": "匹配神经零假设 5.05% / 5.09%；跨标准化暴涨 +40.14/+49.80 pp（MDN）与 +43.24/+44.78 pp（RQ-NSF）；精确离散权重将零假设 χ²_27 从 129.75/191.44 降至 15.64/37.37，先验偏移保持 >18,400",
      "conclusion": "输入变换一致性与离散箱宽权重是有效解读神经后验校准测试的必要前提",
      "source": "PDF §8, Fig. 4(b)-(c), Table 5B, Table F.5"
    }
  ]
}
```

## 11 / 实操审计协议、工程复现体系与核心局限

### 三步实操审计协议（Section 9 & Table 2）

在解读任何有限参考库秩检验的拒绝结论前，论文建议按以下三步核查（PDF §9, Table 2）：
1. **隔离拟合角色**：采用独立 Split 或置换行对称 LOO 消除样本内复用（Mode I）；网格类目录同时用平滑或有界 Brier 保留全部观测事件。
2. **先做参考库支集预检并完整上报**：在独立 pilot 参考库上调用 `catalog_singleton_diagnostics(ref)`（Theorem 2）检查支集是否过稀，测试阶段如实报告配对判决、无效计数、平滑 $\tau$ / Brier 灵敏度，并在需要控制计数偏移时配合精确计数 LOO 或连续可行性分层 `feasibility_hybrid_bins`（Prop. 6）。
3. **验证 ML 管道的逐点不变性与变换匹配**：对 PyOD 等转导式异常检测器套用固定拟合参数的逐点包装器并配 `split_rank`；对神经 SBI 核对所有对比臂均使用自有标准化变换，并对非整除预算的严格秩 SBC 使用精确离散零分布权重。

### 工程实现与可复现架构（Appendix G）

- **零第三方依赖精确核心**：公开库 `finiterank`（`spatial_rank.py`，MIT 许可）[2](#ref-2) 将三值秩区间、弃权归因与 Prop. 6 连续分箱完全建立在 Python 标准库 `fractions.Fraction` 上（`python3 -S` 验证零 `numpy`/`scipy` 导入）；对一般多格对数评分则明确划分精确度层级，并以精确整数比交叉核验。
- **离线 10 秒验真与归档分层**：伴随的 Zenodo 证据包 [3](#ref-3) 提供 `verify_submission.py`（支持 `--stdlib-only`），可在 10 秒内校验全部 SHA-256 摘要并直接从归档 `.npz` 数组重算 PyOD 3.6.9 与 160 模型 SBI 统计量；8 张次级/历史表（含 39 行完整摘要台账）与 5 张重复附图完整保存于 `EXTENDED_AUDITS.md`，保证 47 页主 PDF 零跨节浮动体漂移、零稀疏孤页。

### 诚实边界与未解局限（读完必须记住的 7 条限定）

1. **定理假设边界**：Theorem 1 依赖独立落点与有界集中；Theorem 2(i) 要求目录可交换，Theorem 2(ii) 的方差与 McDiarmid 界需要 i.i.d. 目录及有界占格数 $|B(c)| \le d$（且单库 5 pp 最坏尾界在 $M_{\mathrm{cat}} = 512$ 下空泛，实际仍需经验或独立重复库评估）。
2. **分层权衡与非嵌套**：Prop. 6 在改变阈值时不保证拒绝集嵌套，合并层内存在残余计数漂移；且在加州/意大利四叉树覆盖与活跃检出两轴上不如固定混合 $m_{\min}=100$，意大利预注册对比（`-2.64 pp`）未达 `+5.0 pp` 目标。
3. **真实地震日仅为回溯描述**：真实观测窗口跨天存在历史依赖且共享模型库，其通过/拒绝计数是描述性审计，不能外推为独立样本置信区间或模型优劣排名。
4. **开源 STPP 与 SMASH 资产约束**：开源 MIT 神经 STPP 截断了 9.03% 边界事件并采用简化历史传播，且原始拟合含未归一化 $-\log\sigma$ 项（已通过归一化重拟合交叉验证）；SMASH 配对仅 $G = 9$ 天（第 2793 天超时），且因上游无许可不分发其原始资产。
5. **PyOD 抽样与置信区间范围**：PyOD 3.6.9 的 50 次划分中 Shuttle 复用了单一官方训练/测试划分（变换种子与互不相交查询块），自助区间条件于固定的 5 个数据集与 3 个检测器，不包含跨新数据集的泛化不确定性。
6. **SBI 架构对比存在配方耦合且诊断偏单变量**：MDN 与 RQ-NSF 同时变动了架构、学习率与步数预算，因此留出 LOO KDE 从 `3.92%` 升至 `4.67%` 不能单纯归因于归一化流表达力；同时严格秩 SBC 仅检验第一坐标边际秩，未涵盖学习型多变量分类器诊断（如 L-C2ST）。
7. **方法定位**：全文审计的是「有限样本统计检验程序是否有效、公平」，而非为任何地震预报模型或异常检测器背书或排名。

## 12 / 理解自测

```paper-check
{
  "title": "检验关键机制与证据边界的理解",
  "items": [
    {
      "question": "在细网格（0.1°）神经 STPP 上，原生 pyCSEP 有效样本的 5% 拒绝率仅 0.78%（29/3,738），为什么这反而是一个严重的失效信号，而不是说明模型拟合得很好？",
      "hint": "结合选择协方差恒等式与 Eq. (2) 私有槽位分离。",
      "answer": "在精确校准的混池 LOO 下，全部 3,988 个目标本应有 216 次（5.42%）下尾拒绝；但满足 Eq. (2) 时，250 个原生无效的私有目录被死死锁定在最底端排名槽位，直接吞掉了其中 207 次拒绝。按选择协方差恒等式，由于拒绝事件 A 与保留事件 V 强烈负相关，有效集条件拒绝率被压低到 0.78%——看似极其安静，实则是在已知错配 ETAS 上会抹掉 3.6–65.6 pp 真实检出功效的静默盲区。",
      "source": "PDF §4, §7.1, Eq. (2), Table 4B, App. E.3"
    },
    {
      "question": "如果用 Theorem 2 的参考库孤例诊断在测试前挑选网格，为什么不能把单个 pilot 参考库设得远大于测试预算 M_test，也不能在单个库内对目录做有放回 bootstrap 来算标准误？",
      "hint": "分别回看 Theorem 2(i) 的无偏目标与孤例定义 O_j = 1。",
      "answer": "第一，规模为 M_pilot 的零填充库无偏估计的是预算 M_pilot - 1 下的无效率，且无效率随 M 单调不增；若 M_pilot > M_test + 1，会系统性低估测试时的真实无效率（反保守）。正确做法是匹配 M_pilot = M_test + 1，并通过 R 个互不相交的独立 pilot 库求均值降方差。第二，在单个库内对目录做有放回 bootstrap 会抽到重复目录，把原本的孤例格 O_j = 1 变成 O_j >= 2，导致无效率估计系统性下偏。",
      "source": "PDF §3.1, Thm. 2(i)-(ii), §4, App. B"
    },
    {
      "question": "PyOD 3.6.9 审计中，「精确 2× 查询行复制」对照如何一刀切开 DIF 与 ECOD/COPOD 的批耦合机理？",
      "hint": "比较两类检测器在预测阶段是否把查询行与训练行混在一起。",
      "answer": "将查询批每行精确复制一份后，查询分布的均值和方差完全不变，因此只在查询批内部做 StandardScaler 的 DIF 产生 0/4,350（0.00%）得分漂移；而 ECOD 与 COPOD 在 decision_function 中把训练集与查询集拼接起来算经验 CDF，行复制改变了拼接样本中查询行相对训练行的混合权重与尾部分母，因而全部 4,350 个得分均偏移并翻转了 173（3.98%）与 254（5.84%）个异常判决。",
      "source": "PDF §8, Fig. 4(a), Table 5A, Table F.4"
    },
    {
      "question": "在 64 个后验参考样本的严格秩 Talts SBC（10 箱直方图）中，为什么传统等权 1/10 卡方检验会在完全正确的匹配神经零假设下大幅假阳性报警？",
      "hint": "检查 m + 1 = 65 除以 10 的余数。",
      "answer": "当参考数 m = 64 时，无结值严格秩 r 均匀分布在 {0, 1, ..., 64} 共 65 个离散值上。按 floor(10r/65) 分成 10 箱时，65 不能被 10 整除，导致 5 个箱各含 6 个秩、另外 5 个箱各含 7 个秩（箱概率分别为 6/65 与 7/65，相差逾 15%）。在数万次评估下，这种固定离散偏差被样本量 N 急剧放大，把零假设 χ²_27 虚高到 129.75 / 191.44；换用精确离散零分布箱宽权重后立刻恢复校准至 15.64 / 37.37。",
      "source": "PDF §8, Fig. 4(c), Table 5B, Table F.5, App. F.4"
    }
  ]
}
```

## 13 / 资料出处

- <span id="ref-1">[1]</span> Xiaofeng Shi, Qian Kou, and Hua Zhou (Beijing Academy of Artificial Intelligence). *Auditing Rank-Based Evaluation with Finite Reference Banks*. Signed arXiv preprint, 47 pages (Appendices A–G, 6 figures, 30 numbered tables + `EXTENDED_AUDITS.md`), December 2026. [arXiv:2612.21959v2](https://arxiv.org/abs/2612.21959v2) · [47 页精简预印本 PDF](https://xiaofengshi.github.io/finiterank/media/manuscript.pdf) · [Hugging Face Papers](https://huggingface.co/papers/2612.21959).
- <span id="ref-2">[2]</span> Xiaofeng Shi, Qian Kou, and Hua Zhou. *FiniteRank (`spatial_rank`)* `v0.3.0` — open-source Python toolkit (MIT License) and project homepage. [GitHub: xiaofengShi/finiterank](https://github.com/xiaofengShi/finiterank) · [Project Homepage](https://xiaofengshi.github.io/finiterank/).
- <span id="ref-3">[3]</span> Companion offline verification and evidence archive (`verify_submission.py`, archived `.npz` arrays, frozen protocols, and SHA-256 manifests; CC BY 4.0). [Zenodo DOI: 10.5281/zenodo.23943524](https://doi.org/10.5281/zenodo.23943524).
- <span id="ref-4">[4]</span> S. Stockman et al. *EarthquakeNPP: Benchmark datasets for earthquake forecasting with neural point processes*. Referenced in Sec. 1 & Sec. 7 for 10,000-catalog California ETAS and SMASH protocols.
- <span id="ref-5">[5]</span> pyCSEP (`v0.6.3` / `v0.8.0`), Collaboratory for the Study of Earthquake Predictability spatial catalog S-test implementation. Referenced in Sec. 2 Def. 1 & App. C.1.
- <span id="ref-6">[6]</span> K. Bayliss et al. (2022). Five-year California `inlabru` forecast archive (`M >= 4.95`, 10,000 catalogs/bank, 2006–2021). [Zenodo DOI: 10.5281/zenodo.6534724](https://doi.org/10.5281/zenodo.6534724).
- <span id="ref-7">[7]</span> Y. Zhao et al. *PyOD: A Python Toolbox for Scalable Outlier Detection* (`v2.0.5` & `v3.6.9`, including `ECOD`, `COPOD`, and `DIF`). Referenced in Sec. 8 & App. F.2–F.3.
- <span id="ref-8">[8]</span> S. Talts et al. (2018), *Validating Bayesian Inference Algorithms with Simulation-Based Calibration*; J.-M. Lueckmann et al. (2021), *Benchmarking Simulation-Based Inference (`sbibm`)*; C. Durkan et al. (2019), *Neural Spline Flows (RQ-NSF)*. Referenced in Sec. 8 & App. F.4.
- <span id="ref-9">[9]</span> G. Gurevich and A. Vexler (2019); J. Besag and P. Clifford (1989); G. Shafer and V. Vovk (2008); J. Lei et al. (2013) — Monte Carlo and conformal randomized rank calibration foundations. Referenced in Sec. 2 & Sec. 4.
