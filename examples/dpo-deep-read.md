<!-- paper-reading-lang: en -->
<!-- paper-reading-theme: cobalt -->
<!-- paper-reading-mode: deep -->

<!-- Deep Reading coverage
| Source section / object | Role in the argument | Explanation location / status |
| --- | --- | --- |
| §1 Introduction & Fig. 1 (pp. 1–2) | Frames RLHF complexity and the closed-form change-of-variables thesis | §01 (Fig. 1 embedded with panel cues) |
| §2 Related Work (pp. 2–3) | Positions DPO against instruction tuning, RLHF/RLAIF, contextual dueling bandits, and PbRL | §01 (synthesized with offline-vs-online distinction) |
| §3 Preliminaries, Eqs. 1–3 (pp. 3–4) | Formalizes SFT, Bradley-Terry reward MLE, and KL-constrained RLHF objective | §02 (all three stages and Eqs. 1–3 explained) |
| §4 DPO Derivation, Eqs. 4–7 & App. A.1–A.3 (pp. 4, 15–17) | Derives optimal policy via Gibbs inequality, inverts for reward, cancels Z(x) in BT and Plackett-Luce | §03 (full step-by-step derivation + Plackett-Luce Eq. 20) |
| §4 Gradient Analysis (p. 5), App. A.4 (p. 17), App. C.3 Table 3 (pp. 21–22) | Explains dynamic per-example sigmoid weighting, flags App. A.4 sign-flip typo, contrasts unlikelihood collapse | §04 (worked numerical trace + paper-contrast) |
| §4 DPO Outline & App. B (pp. 5, 19–20) | Specifies SFT / Preferred-FT initialization, exact PyTorch loss, and default hyperparameters | §07 (algorithm outline, code trace, and hyperparameter table) |
| §5.1 Def. 1, Lemmas 1–2, Thm. 1, Eqs. 8–9 & App. A.5–A.6 Prop. 1 (pp. 5–6, 17–19) | Proves reward equivalence classes, lossless reparameterization, and uniqueness under positivity assumptions | §05 (full proof dependencies, Eq. 8–9, Prop. 1 contradiction proof) |
| §5.2 Instability of Actor-Critic, Eq. 10 (p. 6) | Interprets beta log Z(x) as the soft value baseline of pi_ref explaining PPO gradient variance | §06 (Eq. 10 derivation and baseline variance analysis) |
| §6 Setup & §6.1 IMDb, Fig. 2 left, App. C.1 (pp. 7–9, 20) | Evaluates exact reward–KL Pareto frontier with ground-truth sentiment classifier | §08 (Fig. 2 embedded, 22-run sweep protocol, PPO-GT dominance) |
| §6.2 TL;DR & Anthropic-HH, Fig. 2 right, Fig. 3, App. D.1 Fig. 4, App. D.2 Tables 4–10 (pp. 7–9, 22–26) | Tests scaling to 6B summarization and 2.8B dialogue, Best-of-N plateau, training stability, and failure examples | §09 (Fig. 3 & Fig. 4 embedded; flags missing PPO on HH and hallucination/judge failures) |
| §6.3 OOD Generalization, Table 1 (p. 9) | Evaluates TL;DR-trained DPO vs PPO zero-shot on CNN/DailyMail news articles | §10 (Table 1 + paired redraw chart) |
| §6.4 Human Study, Table 2, App. C.2, App. D.3 Fig. 5 (pp. 10, 20–21, 27) | Validates GPT-4 judge prompts (S) and (C) against 24 analyzed Stanford human raters | §10 (Table 2, prompt sensitivity, study design limits) |
| §7 Discussion & Limitations (p. 10) | Bounds OOD generalization, reward over-optimization, 6B scale limit, and judge prompt sensitivity | §11 (synthesis, limits, experiment atlas, understanding checks) |
| References & Volunteer List (pp. 11–14, 27) | Administrative / bibliographic material | Secondary omission: key references cited in Sources; volunteer names not needed for mechanism |
-->

<!-- Headline evidence check
Source: Rafailov, Sharma, Mitchell, Ermon, Manning, and Finn, "Direct Preference Optimization: Your Language Model is Secretly a Reward Model," NeurIPS 2023, arXiv:2305.18290v3 (29 Jul 2024), 27 pp., PDF SHA-256 92cb3a2b71362acda98a789b03d88688fd33cf5fcf13f81d2b1de30ee7d3b67a.

1. Claim: DPO achieves a strictly better reward–KL frontier than PPO on IMDb controlled sentiment, even when PPO accesses the ground-truth reward (PPO-GT).
   - Evidence: §6.1, Fig. 2 left, App. C.1 (gpt2-large, siebert/sentiment-roberta-large-english oracle, 25k prefixes × 4 samples = 150k pairs, 22 sweep runs across beta in {0.05,0.1,1,5} and PPO target KL in {3,6,9,12}).
   - Boundary: Synthetic preference labels from a single classifier on 2–8 token prefixes; tests optimization efficiency under known reward, not real human preference noise.
   - Locations checked: Hero map, §08 prose & Fig. 2 caption, §11 experiment atlas, both catalogue summaries.

2. Claim: On Reddit TL;DR summarization (GPT-J-6B), DPO reaches ~61% GPT-4 (C) win rate vs human reference at T=0.0 (vs PPO ~57% peak), holds up better across temperatures, and wins 58% head-to-head in human evaluation (T=0.25 vs PPO T=0).
   - Evidence: §6.2, Fig. 2 right, §6.4 Table 2 (N=272 human judgments for DPO vs PPO-0).
   - Boundary: At T=1.0, Best-of-128 (~47%) outperforms DPO (~39%); GPT-4 win rate for DPO vs PPO-0 shifts by 7 pp across judge prompts (47% under prompt S vs 54% under prompt C); preference data came from a different similarly trained SFT model.
   - Locations checked: Hero map, §09 prose & Fig. 2 caption, §10 Table 2 & prose, §11 experiment atlas & check #6, both catalogue summaries.

3. Claim: On Anthropic-HH single-turn dialogue (Pythia-2.8B), DPO is the only computationally efficient tested method that exceeds 50% GPT-4 win rate vs dataset-chosen responses, and on OOD CNN/DailyMail transfer DPO beats PPO (0.36 vs 0.26 at T=0; 0.31 vs 0.23 at T=0.25).
   - Evidence: §6.2 Fig. 3 left/right, §6.3 Table 1.
   - Boundary: No working PPO baseline is reported on Anthropic-HH (public 6B TRLX PPO checkpoint failed to beat base Pythia-2.8B, so Best-of-128 serves only as a rough proxy); at T=0.25 DPO (~37%) trails Best-of-128 (~54%); Fig. 3 right shows a slight late-step dip by step 3300; Appendix Tables 9–10 document factual hallucinations and a GPT-4 judge error.
   - Locations checked: Hero map, §09 prose & Fig. 3 caption, §10 Table 1 & chart, §11 experiment atlas & limits, both catalogue summaries.
-->

<!-- Audit
- Source identity: arXiv:2305.18290v3 (29 Jul 2024), 27 pages, NeurIPS 2023. Full PDF read including Appendices A–D; no inaccessible sections.
- Assumed audience: ML researcher familiar with autoregressive LMs, cross-entropy, KL divergence, and basic RL, new to DPO's exact derivation and empirical bounds.
- Interaction decision: Static original figures (Figs. 1–4), worked algebra/numeric traces, structured cards, and a paired OOD chart communicate every mathematical and empirical relationship clearly; an interactive iframe would not expose a paper-specific mechanism that the worked gradient and reward-margin calculations do not already resolve.
- Source discrepancy recorded: Appendix A.4 Eq. 21 (PDF p. 17) flips the sign of u inside log sigmoid relative to Eq. 7 (p. 4), p. 5 gradient, and Appendix B PyTorch code (p. 20); noted explicitly in §04.
- Verification limits: AI-assisted source audit and arithmetic verification; no training runs reproduced and no independent human comprehension study conducted.
-->

# Direct Preference Optimization: Turning KL-Constrained RLHF into Weighted Preference Classification

<span class="source-ref">Source: Rafael Rafailov, Archit Sharma, Eric Mitchell, Stefano Ermon, Christopher D. Manning, and Chelsea Finn (Stanford University & CZ Biohub), Direct Preference Optimization: Your Language Model is Secretly a Reward Model, NeurIPS 2023, <a href="https://arxiv.org/abs/2305.18290v3">arXiv:2305.18290v3</a>, 29 Jul 2024, 27 pp. PDF SHA-256: 92cb3a2b71362acda98a789b03d88688fd33cf5fcf13f81d2b1de30ee7d3b67a.</span>

```paper-map
{"thesis":"By inverting the closed-form optimal policy of KL-constrained RLHF, Direct Preference Optimization (DPO) expresses an implicit reward directly through policy log-probability ratios, cancels the intractable partition function inside the Bradley-Terry model, and solves preference alignment with a single binary cross-entropy loss.","reader":"ML researchers familiar with autoregressive language models, KL divergence, and basic RL who want to reconstruct DPO's exact derivations, equivalence-class theory, and empirical boundaries without reopening the PDF.","goals":["Derive the closed-form KL-optimal policy via Gibbs' inequality and verify why the partition function Z(x) cancels in both Bradley-Terry and Plackett-Luce losses","Compute the DPO gradient weight on a concrete preference pair and explain why unweighted unlikelihood degenerates","Trace Theorem 1 and Proposition 1 to identify which unique reward representative DPO selects in each equivalence class","Separate what the IMDb, TL;DR, Anthropic-HH, OOD, and human-validation experiments actually establish from their protocol limits"],"outcome":"A single-stage classification objective that matches or beats PPO-based RLHF on sentiment control, 6B summarization, and 2.8B dialogue without reward modeling, on-policy sampling, or value-function baselines.","outcomeSource":"PDF §§1, 4–6, Tables 1–2, Figs. 1–4, Appendices A–D","items":[{"number":"01","label":"Problem","signal":"RLHF complexity","text":"Standard RLHF fits a separate reward model and then runs unstable, compute-heavy online RL (typically PPO) with on-policy sampling and value baselines.","source":"PDF §§1, 3, 5.2"},{"number":"02","label":"Reparameterization","signal":"Z(x) cancels","text":"Inverting the KL-optimal Gibbs distribution writes reward in terms of log policy ratios plus a prompt-only normalizer that cancels out in pairwise preference differences.","source":"PDF §4, Eqs. 4–7, App. A.1–A.3"},{"number":"03","label":"Update mechanics","signal":"Dynamic weight","text":"The gradient raises preferred log-probability and lowers dispreferred log-probability, weighted by how badly the implicit reward misorders the pair.","source":"PDF §4 p. 5, App. A.4, App. C.3"},{"number":"04","label":"Theory","signal":"Lossless & unique","text":"Theorem 1 and Proposition 1 prove that every Plackett-Luce reward equivalence class contains a unique representative expressible through a valid normalized policy.","source":"PDF §5.1, App. A.5–A.6"},{"number":"05","label":"Empirical evidence","signal":"Up to 6B LMs","text":"DPO dominates the IMDb reward–KL frontier even over oracle PPO-GT, reaches ~61% TL;DR win rate (58% human vs PPO-0), and transfers better to CNN/DailyMail.","source":"PDF §§6.1–6.4, Figs. 2–3, Tables 1–2"},{"number":"06","label":"Limits","signal":"Scope & judge noise","text":"Anthropic-HH lacks a working PPO comparator, DPO trails Best-of-128 at low temperature on HH, GPT-4 scores shift 7 pp across judge prompts, and models stop at 6B.","source":"PDF §§6.2, 6.4, 7, App. D.2–D.3"}]}
```

> **Suggested reading path.** To reconstruct the full argument from first principles, read sequentially from [Section 01](#section-1) through [Section 11](#section-11). To jump straight to the exact mathematical proofs and the Appendix A.4 sign-typo check, start at [Section 03](#section-3) through [Section 06](#section-6). To audit the experiments, missing comparators, and human study directly, start at [Section 08](#section-8).

## 01 / The alignment bottleneck and the change-of-variables bet

Unsupervised pre-training equips large language models with broad knowledge and diverse skills, but it trains them to imitate human text generated under conflicting goals and quality levels [1](#ref-1). A model that knows common coding bugs or widespread misconceptions should understand them without producing them by default. Aligning a pre-trained model toward preferred behavior is therefore a **selection problem**: reshaping an existing distribution rather than teaching language from scratch.

Prior alignment pipelines rely on **Reinforcement Learning from Human Feedback (RLHF)** [2](#ref-2). Because collecting relative human comparisons between two candidate responses is often easier than collecting expert demonstrations, RLHF inserts an intermediate step: first train a neural reward model on preference pairs, then fine-tune the language model policy using online reinforcement learning (usually PPO [3](#ref-3)) to maximize predicted reward while penalizing KL divergence from the initial reference model. That two-stage loop requires holding multiple large models in memory, sampling autoregressive rollouts inside the inner optimization loop, fitting or approximating a value baseline, and tuning sensitive RL hyperparameters.

Original Figure 1 contrasts that two-stage RLHF loop against Direct Preference Optimization (DPO): look at the middle feedback cycle on the left (*reward model* ⇄ *LM policy* via reward labeling and completion sampling) and notice that DPO removes the entire RL cycle on the right, connecting *preference data* directly to *final LM* via a single maximum-likelihood classification step.

![Figure 1 comparing the two-stage RLHF pipeline on the left against single-stage DPO maximum-likelihood training on the right](assets/dpo-fig1-pipeline.png)

*Original Figure 1, PDF p. 2. Left: standard RLHF fits an explicit reward model by maximum likelihood and then runs an iterative reinforcement learning loop that samples completions from the LM policy and scores them with the reward model. Right: DPO maps preference data directly to the final LM with a single maximum-likelihood loss, eliminating both the explicit reward model and on-policy RL sampling.*

Positioning against earlier preference-learning paradigms highlights why DPO takes an offline analytical route (PDF §2, pp. 2–3):

- **Instruction tuning (SFT)** learns from curated demonstrations, which are harder to author at scale than pairwise judgments and provide no explicit negative signal against plausible but flawed completions.
- **Contextual dueling bandits (CDB)** define optimality through a von Neumann winner using *online* preference queries, whereas LLM alignment normally starts from a *fixed offline batch* of human comparisons.
- **Preference-based RL (PbRL)** handles offline trajectories, yet typically still estimates an explicit latent reward function before running RL.

DPO's central bet is a **change of variables**: instead of fitting a reward model $r_\phi$ and searching for its optimal policy $\pi_\theta$ with RL, write the reward function analytically in terms of its own optimal policy, substitute that expression directly into the preference likelihood, and optimize $\pi_\theta$ with standard supervised cross-entropy.

```paper-path
{"title":"From preference pairs to an aligned policy under DPO","intro":"Operational order of DPO's training pipeline; unlike PPO, sampling happens only when building or reusing the offline dataset, never inside policy gradient steps.","stages":[{"title":"Initialize reference policy","role":"Stage 1 · SFT","action":"Start from an SFT model trained on task demonstrations; if no SFT checkpoint exists, fine-tune the base LM on preferred completions y_w only (Preferred-FT).","why":"Keeps preference pairs in-distribution for the reference policy pi_ref so KL regularization anchors the update to a realistic starting distribution.","cost":"When true SFT is unavailable (as in Anthropic-HH), Preferred-FT only approximates the data-generating distribution.","output":"Frozen reference policy pi_ref and initial policy weights pi_theta = pi_ref","source":"PDF §§3–4, pp. 3, 5"},{"title":"Collect or reuse offline pairs","role":"Stage 2 · Data","action":"Pair prompts x with preferred completion y_w and dispreferred completion y_l from human (or classifier) comparisons.","why":"Provides relative quality signals under the Bradley-Terry assumption without requiring scalar reward annotations.","cost":"Fixed offline dataset; DPO cannot directly exploit additional unlabeled prompts without self-labeling extensions.","output":"Static preference dataset D = {(x, y_w, y_l)}","source":"PDF §§3–4, 7, pp. 3, 5, 10"},{"title":"Score implicit log-ratios","role":"Stage 3 · Forward","action":"Compute sequence log-probabilities of y_w and y_l under both trainable pi_theta and frozen pi_ref, forming the scaled log-ratio difference.","why":"Analytically substitutes the KL-optimal reward reparameterization directly into the Bradley-Terry probability while canceling the intractable partition function Z(x).","cost":"Requires forward passes through two LMs (or cached pi_ref log-probabilities) on every preference pair.","output":"Implicit reward margin beta * (log(pi_theta/pi_ref)(y_w) - log(pi_theta/pi_ref)(y_l))","source":"PDF §4, Eq. 7, App. B"},{"title":"Weighted cross-entropy step","role":"Stage 4 · Update","action":"Minimize negative log-sigmoid of the implicit reward margin via standard gradient descent (RMSprop, lr = 1e-6).","why":"Increases log pi_theta(y_w|x) and decreases log pi_theta(y_l|x) with a dynamic weight sigma(r_hat(y_l) - r_hat(y_w)) that prevents model degeneration.","cost":"Sensitive to preference noise or excessive steps if implicit rewards over-fit the offline pairs.","output":"Aligned LM policy pi_theta (with no separate reward model needed at inference)","source":"PDF §4 p. 5, §7, App. B"}]}
```

## 02 / The three-stage RLHF pipeline formalized

To prove that DPO optimizes the *same* mathematical objective as standard RLHF, the paper first fixes the exact equations of the three-stage RLHF pipeline (PDF §3, pp. 3–4).

**Phase 1 — Supervised Fine-Tuning (SFT).** A pre-trained language model is fine-tuned by maximum likelihood on high-quality downstream demonstrations to produce $\pi^{\mathrm{SFT}}(y \mid x)$.

**Phase 2 — Preference Modeling and Reward Learning.** Given prompts $x$, completions $(y_1, y_2) \sim \pi^{\mathrm{SFT}}(y \mid x)$ are ranked by human annotators, yielding ordered pairs $y_w \succ y_l \mid x$ where $y_w$ is preferred and $y_l$ is dispreferred. Preferences are assumed to arise from an unobserved ground-truth reward $r^*(x, y)$ via the **Bradley-Terry (BT)** model (PDF Eq. 1):

$$p^*(y_1 \succ y_2 \mid x) = \frac{\exp\bigl(r^*(x, y_1)\bigr)}{\exp\bigl(r^*(x, y_1)\bigr) + \exp\bigl(r^*(x, y_2)\bigr)}$$

Dividing numerator and denominator by $\exp(r^*(x, y_1))$ shows that the BT probability depends **only on the reward difference**, $p^*(y_1 \succ y_2 \mid x) = \sigma(\Delta r^*)$ with $\Delta r^* = r^*(x, y_1) - r^*(x, y_2)$ and logistic sigmoid $\sigma(u) = (1 + e^{-u})^{-1}$. From a static preference dataset $\mathcal{D}$ of $N$ triples $(x^{(i)}, y_w^{(i)}, y_l^{(i)})$, standard RLHF fits a parametric reward network $r_\phi(x, y)$ (usually $\pi^{\mathrm{SFT}}$ with a scalar linear head) by minimizing binary cross-entropy (PDF Eq. 2):

$$\mathcal{L}_R(r_\phi, \mathcal{D}) = -\mathbb{E}_{(x, y_w, y_l) \sim \mathcal{D}} \Bigl[ \log \sigma\bigl(r_\phi(x, y_w) - r_\phi(x, y_l)\bigr) \Bigr]$$

Prior RLHF work also normalizes $r_\phi$ so that $\mathbb{E}_{x, y \sim \mathcal{D}}[r_\phi(x, y)] = 0$ for each $x$ to reduce variance during the RL phase.

**Phase 3 — KL-Constrained RL Fine-Tuning.** Holding $\pi_{\mathrm{ref}} = \pi^{\mathrm{SFT}}$ fixed and initializing $\pi_\theta = \pi^{\mathrm{SFT}}$, RLHF maximizes expected learned reward while constraining reverse KL divergence (PDF Eq. 3):

$$\max_{\pi_\theta} \; \mathbb{E}_{x \sim \mathcal{D},\; y \sim \pi_\theta(y \mid x)} \bigl[ r_\phi(x, y) \bigr] - \beta \, \mathbb{D}_{\mathrm{KL}} \bigl[ \pi_\theta(y \mid x) \,\|\, \pi_{\mathrm{ref}}(y \mid x) \bigr]$$

Here $\beta > 0$ sets the KL penalty strength. The KL term serves three operational roles: keeping $\pi_\theta$ inside the distribution where $r_\phi$ remains trustworthy, preserving generation diversity, and preventing mode collapse onto one high-scoring sequence. Because sampling discrete tokens $y \sim \pi_\theta(y \mid x)$ is non-differentiable, PPO optimizes a per-sequence regularized reward:

$$r_{\mathrm{PPO}}(x, y) = r_\phi(x, y) - \beta\bigl(\log \pi_\theta(y \mid x) - \log \pi_{\mathrm{ref}}(y \mid x)\bigr)$$

## 03 / Deriving DPO: from KL-optimal policy to binary cross-entropy

The mathematical core of the paper spans four clean algebraic steps (PDF §4, Eqs. 4–7; complete proofs in Appendices A.1–A.3, pp. 15–17).

### Step 1: Closed-form optimal policy via Gibbs' inequality (Appendix A.1)

Consider the non-parametric optimization of Eq. 3 over all valid distributions $\pi(y \mid x)$ under an arbitrary reward $r(x, y)$ and $\beta > 0$ (PDF App. A.1, Eqs. 11–15):

$$\max_\pi \; \mathbb{E}_{x \sim \mathcal{D}} \, \mathbb{E}_{y \sim \pi(y \mid x)} \left[ r(x, y) - \beta \log \frac{\pi(y \mid x)}{\pi_{\mathrm{ref}}(y \mid x)} \right]$$

Flipping maximization to minimization and dividing by the positive constant $\beta$ yields:

$$\min_\pi \; \mathbb{E}_{x \sim \mathcal{D}} \, \mathbb{E}_{y \sim \pi(y \mid x)} \left[ \log \frac{\pi(y \mid x)}{\pi_{\mathrm{ref}}(y \mid x)} - \frac{1}{\beta} r(x, y) \right]$$

Define the prompt-dependent **partition function** $Z(x)$ and its associated Boltzmann-tilted distribution $\pi_r(y \mid x)$:

$$Z(x) = \sum_y \pi_{\mathrm{ref}}(y \mid x) \exp\left(\frac{1}{\beta} r(x, y)\right)$$

$$\pi_r(y \mid x) = \frac{1}{Z(x)} \pi_{\mathrm{ref}}(y \mid x) \exp\left(\frac{1}{\beta} r(x, y)\right)$$

Because $\pi_{\mathrm{ref}}(y \mid x) \ge 0$ and $\exp(\cdot) > 0$, $\pi_r(y \mid x)$ is non-negative and sums to $1$ over $y$ by definition of $Z(x)$. Multiplying and dividing inside the logarithm by $Z(x)$ rewrites the minimization objective as:

$$\min_\pi \; \mathbb{E}_{x \sim \mathcal{D}} \Bigl[ \mathbb{D}_{\mathrm{KL}} \bigl( \pi(y \mid x) \,\|\, \pi_r(y \mid x) \bigr) - \log Z(x) \Bigr]$$

Crucially, $Z(x)$ depends only on $x$, $\pi_{\mathrm{ref}}$, $r$, and $\beta$ — it has **zero dependence on $\pi$**. By Gibbs' inequality, $\mathbb{D}_{\mathrm{KL}}(\pi \| \pi_r) \ge 0$ with equality if and only if $\pi(y \mid x) = \pi_r(y \mid x)$ everywhere. Therefore $\pi_r$ (PDF Eq. 4) is the unique closed-form maximizer of the KL-constrained RL objective.

Why does standard RLHF not simply sample from Eq. 4 using a learned $r_\phi$? Because computing $Z(x)$ requires summing $\pi_{\mathrm{ref}}(y \mid x) \exp(r_\phi(x, y)/\beta)$ over the exponentially huge space of all possible token sequences $y$. Estimating $Z(x)$ directly is intractable.

### Step 2: Invert the closed form to express reward via the policy

Rather than going from $r$ to $\pi_r$, DPO reverses the arrow. Taking the natural logarithm of both sides of Eq. 4 and solving for $r(x, y)$ gives (PDF Eq. 5):

$$r(x, y) = \beta \log \frac{\pi_r(y \mid x)}{\pi_{\mathrm{ref}}(y \mid x)} + \beta \log Z(x)$$

This identity still contains the unknown $\beta \log Z(x)$, but that unknown term depends **only on the prompt $x$, never on the completion $y$**.

### Step 3: Cancel $Z(x)$ inside the Bradley-Terry preference model (Appendix A.2)

Applying Eq. 5 to the ground-truth reward $r^*$ and its corresponding optimal policy $\pi^*$, and plugging both completions $y_1$ and $y_2$ for the *same* prompt $x$ into the Bradley-Terry difference $r^*(x, y_1) - r^*(x, y_2)$:

$$r^*(x, y_1) - r^*(x, y_2) = \beta \log \frac{\pi^*(y_1 \mid x)}{\pi_{\mathrm{ref}}(y_1 \mid x)} - \beta \log \frac{\pi^*(y_2 \mid x)}{\pi_{\mathrm{ref}}(y_2 \mid x)}$$

The additive $+\beta \log Z(x)$ and $-\beta \log Z(x)$ terms cancel identically. Thus the exact human preference probability is determined solely by $\pi^*$ and $\pi_{\mathrm{ref}}$ (PDF Eq. 6):

$$p^*(y_1 \succ y_2 \mid x) = \sigma \left( \beta \log \frac{\pi^*(y_1 \mid x)}{\pi_{\mathrm{ref}}(y_1 \mid x)} - \beta \log \frac{\pi^*(y_2 \mid x)}{\pi_{\mathrm{ref}}(y_2 \mid x)} \right)$$

### Step 4: Maximum likelihood directly over $\pi_\theta$ and the Plackett-Luce extension

Replacing $\pi^*$ with a parametric policy $\pi_\theta$ and minimizing the negative log-likelihood over preference pairs $(x, y_w, y_l) \sim \mathcal{D}$ gives the **DPO objective** (PDF Eq. 7):

$$\mathcal{L}_{\mathrm{DPO}}(\pi_\theta; \pi_{\mathrm{ref}}) = -\mathbb{E}_{(x, y_w, y_l) \sim \mathcal{D}} \left[ \log \sigma \left( \beta \log \frac{\pi_\theta(y_w \mid x)}{\pi_{\mathrm{ref}}(y_w \mid x)} - \beta \log \frac{\pi_\theta(y_l \mid x)}{\pi_{\mathrm{ref}}(y_l \mid x)} \right) \right]$$

**Plackett-Luce generalization (Appendix A.3, Eqs. 18–20).** When annotators rank $K$ completions $y_1, \dots, y_K$ into a permutation $\tau: [K] \to [K]$, the Plackett-Luce probability is a product of $K$ sequential softmax terms over the remaining unchosen items. Substituting Eq. 5 into each softmax factor multiplies both numerator and denominator by $\exp(\beta \log Z(x)) = Z(x)^\beta$, which cancels in every factor. Denoting the implicit reward by $\hat{r}_\theta(x, y)$ (defined as $\beta \log(\pi_\theta/\pi_{\mathrm{ref}})$), the generalized ranking loss is (PDF Eq. 20):

$$\mathcal{L}_{\mathrm{DPO}}^{\mathrm{PL}}(\pi_\theta; \pi_{\mathrm{ref}}) = -\mathbb{E}_{\tau, y_{1:K}, x \sim \mathcal{D}} \left[ \log \prod_{k=1}^K \frac{\exp\bigl(\hat{r}_\theta(x, y_{\tau(k)})\bigr)}{\sum_{j=k}^K \exp\bigl(\hat{r}_\theta(x, y_{\tau(j)})\bigr)} \right]$$

For $K = 2$ with $\tau(1) = w$ and $\tau(2) = l$, the $k=2$ factor equals $1$ and the $k=1$ factor recovers Bradley-Terry Eq. 7 identically.

## 04 / Gradient mechanics, implicit rewards, and why naive unlikelihood collapses

Differentiating Eq. 7 with respect to policy parameters $\theta$ exposes *how* DPO moves probability mass and why its exact functional form matters operationally (PDF §4, p. 5).

Define the **implicit reward** and **reward margin**:

$$\hat{r}_\theta(x, y) = \beta \log \frac{\pi_\theta(y \mid x)}{\pi_{\mathrm{ref}}(y \mid x)}, \qquad m_\theta = \hat{r}_\theta(x, y_w) - \hat{r}_\theta(x, y_l)$$

Using $\frac{d}{dm}[-\log \sigma(m)] = -\sigma(-m)$ and noting $\nabla_\theta \log \pi_{\mathrm{ref}} = 0$ (reference parameters are frozen), the chain rule yields the exact per-example gradient:

$$\nabla_\theta \mathcal{L}_{\mathrm{DPO}} = -\beta \, \sigma\bigl(\hat{r}_\theta(x, y_l) - \hat{r}_\theta(x, y_w)\bigr) \Bigl[ \nabla_\theta \log \pi_\theta(y_w \mid x) - \nabla_\theta \log \pi_\theta(y_l \mid x) \Bigr]$$

> **Source discrepancy in Appendix A.4 (PDF p. 17).** In the main text (PDF Eq. 7, p. 4; gradient equation, p. 5) and the reference PyTorch code (Appendix B, p. 20), the loss is $-\log \sigma(m_\theta)$ with margin $m_\theta = \hat{r}_w - \hat{r}_l$ and gradient weight $\sigma(-m_\theta) = \sigma(\hat{r}_l - \hat{r}_w)$ — larger when the dispreferred completion scores higher. In Appendix A.4 (Eq. 21, p. 17), the paper inadvertently swapped $y_w$ and $y_l$ inside $\log \sigma(\cdot)$, writing $u = \hat{r}_l - \hat{r}_w$, which yields the flipped weight $\sigma(\hat{r}_w - \hat{r}_l)$ before appealing back to the main-text formula. The derivation above follows the consistent main-text Eq. 7 and Appendix B code.

Two forces operate simultaneously in every update:

1. **Direction:** increasing $\log \pi_\theta(y_w \mid x)$ while decreasing $\log \pi_\theta(y_l \mid x)$ via their score-function difference inside the brackets above.
2. **Dynamic per-example weight:** $\beta \, \sigma(-m_\theta)$ scales the step by how severely the implicit reward misranks the pair, modulated by $\beta$.

### Worked numerical trace: dynamic weighting vs. naive unlikelihood

**Teaching example (constructed arithmetic, not reported measurements).** Fix $\beta = 0.1$ and define the per-completion log-probability shifts from $\pi_{\mathrm{ref}}$:

$$\Delta_w = \log \frac{\pi_\theta(y_w \mid x)}{\pi_{\mathrm{ref}}(y_w \mid x)}, \qquad \Delta_l = \log \frac{\pi_\theta(y_l \mid x)}{\pi_{\mathrm{ref}}(y_l \mid x)}$$

Comparing three states of a single preference pair $(y_w, y_l)$:

| Training state | $\Delta_w$ | $\Delta_l$ | Margin $m_\theta = \beta(\Delta_w - \Delta_l)$ | Weight $\sigma(-m_\theta)$ | Effective scale $\beta \sigma(-m_\theta)$ |
| --- | --- | --- | --- | --- | --- |
| At initialization ($\pi_\theta = \pi_{\mathrm{ref}}$) | $0.0$ | $0.0$ | $0.00$ | $0.500$ | $0.050$ |
| Misordered ($\pi_\theta$ favors $y_l$ strongly) | $-10.0$ | $+10.0$ | $-2.00$ | $0.881$ | $0.088$ |
| Already well ordered ($\pi_\theta$ favors $y_w$) | $+15.0$ | $-15.0$ | $+3.00$ | $0.047$ | $0.005$ |

Three structural consequences appear immediately from the numbers:

- **Initialization symmetry:** At step 0, $\Delta_w = \Delta_l = 0$, so every pair starts with weight $0.5$ regardless of absolute sequence length or initial probabilities.
- **Error-driven focus:** A strongly misordered pair ($m_\theta = -2.0$) receives $\sigma(+2.0) \approx 0.881$, nearly $19\times$ more gradient weight than an already-ordered pair ($m_\theta = +3.0$, weight $\sigma(-3.0) \approx 0.047$).
- **Automatic braking against degeneration:** Once $y_w$ comfortably outscores $y_l$ relative to $\pi_{\mathrm{ref}}$, $\sigma(-m_\theta) \to 0$ and the downward push on $\log \pi_\theta(y_l \mid x)$ shuts off.

Without that dynamic weight, **naive unlikelihood** maximizes $\log \pi_\theta(y_w \mid x)$ minus $\alpha \log \pi_\theta(y_l \mid x)$ with constant weight $\alpha$ even after $y_l$ is already unlikely. Appendix C.3 (Table 3, PDF p. 22) shows the catastrophic consequence on TL;DR summarization: unconstrained likelihood minimization causes the language model to collapse into repetitive gibberish (`"girl when when when when ... whenUB"`), which is why unlikelihood was excluded from both the summarization and dialogue benchmarks.

```paper-contrast
{"title":"DPO vs. Naive Unlikelihood on preference pairs","intro":"Both objectives push up log pi(y_w|x) and push down log pi(y_l|x), but differ in how they anchor the push to the reference model and terminate updates.","branches":[{"name":"Direct Preference Optimization (DPO)","lead":"Margin-weighted cross-entropy anchored to pi_ref","scope":"Works across IMDb sentiment, GPT-J-6B TL;DR summarization, and Pythia-2.8B Anthropic-HH dialogue.","judge":"Implicit reward margin beta * (Delta_w - Delta_l) relative to frozen reference pi_ref.","signal":"Sigmoid weight sigma(-m_theta) concentrates gradient on misordered pairs and decays toward zero once the implicit reward separates y_w from y_l.","why":"Preserves language fluency and strictly matches the KL-constrained RLHF optimum without requiring a separate reward model.","source":"PDF §4 p. 5, §6.1–6.2, App. B"},{"name":"Naive Unlikelihood","lead":"Unbounded log-likelihood minus fixed alpha * dispreferred log-likelihood","scope":"Included only on IMDb sentiment (alpha in {0.05, 0.1, 0.5, 1}); dropped from summarization and dialogue.","judge":"Raw log-probabilities with no reference-policy ratio and no margin-dependent damping.","signal":"Fixed negative gradient -alpha * grad log pi(y_l|x) keeps pushing down dispreferred sequences without a built-in KL floor or saturation brake.","why":"Simple heuristic, but unconstrained probability suppression drives model degeneration into repetitive token loops on open-ended tasks.","source":"PDF §4 p. 5, §6, App. C.3 Table 3"}]}
```

## 05 / Equivalence classes, generality, and uniqueness of the DPO reward

A natural theoretical objection arises immediately: restricting rewards to the policy-ratio form $\beta \log(\pi / \pi_{\mathrm{ref}})$ looks narrower than arbitrary neural networks $r_\phi(x, y)$. Does DPO sacrifice expressive power over the set of learnable preferences? Section 5.1 and Appendices A.5–A.6 prove that the answer is **no**, provided $\pi_{\mathrm{ref}}(y \mid x) > 0$ for all $(x, y)$ and $\beta > 0$.

### Equivalence classes and invariance (Definition 1, Lemmas 1–2)

**Definition 1 (PDF p. 5).** Two reward functions $r(x, y)$ and $r'(x, y)$ are *equivalent* if and only if there exists a prompt-only function $f(x)$ such that:

$$r(x, y) - r'(x, y) = f(x)$$

This relation is reflexive, symmetric, and transitive, partitioning all reward functions into disjoint equivalence classes.

**Lemma 1 (Preference invariance, App. A.5, p. 17).** If $r'(x, y) = r(x, y) + f(x)$, then in the Plackett-Luce ranking probability (and Bradley-Terry for $K = 2$), every exponential factors as $\exp(r + f(x)) = \exp(f(x)) \exp(r)$. The common factor $\exp(f(x))$ cancels between numerator and denominator in every product term, so $p_{r'} = p_r$ for every ranking $\tau$.

**Lemma 2 (Optimal-policy invariance, App. A.5, pp. 17–18).** Substituting $r'(x, y) = r(x, y) + f(x)$ into the closed-form KL-optimal policy (Eq. 4) pulls $\exp\bigl(\frac{1}{\beta} f(x)\bigr)$ out of both the numerator and the partition sum in the denominator; it cancels identically, leaving $\pi_{r'}(y \mid x) = \pi_r(y \mid x)$.

Together, Lemmas 1 and 2 establish that any prompt-only offset $f(x)$ is invisible to both human preference data and the optimal RLHF policy. Recovering *any* representative of the true reward's equivalence class is sufficient to recover $\pi^*$.

### Lossless representation and uniqueness (Theorem 1 & Proposition 1)

**Theorem 1 (PDF p. 6; App. A.6, p. 18).** Assume $\pi_{\mathrm{ref}}(y \mid x) > 0$ for all $(x, y)$ and $\beta > 0$. Every reward equivalence class consistent with Plackett-Luce / Bradley-Terry models can be represented as $r'(x, y) = \beta \log(\pi / \pi_{\mathrm{ref}})$ for some valid probability distribution $\pi(y \mid x)$.

*Proof dependency chain.* Given any reward $r(x, y)$, let $\pi_r$ be its closed-form optimal policy from Eq. 4. Define the projection operator (PDF Eq. 8):

$$f(r; \pi_{\mathrm{ref}}, \beta)(x, y) = r(x, y) - \beta \log \sum_{y'} \pi_{\mathrm{ref}}(y' \mid x) \exp\left(\frac{1}{\beta} r(x, y')\right)$$

1. The subtracted term $\beta \log Z_r(x)$ depends only on $x$, so $r' = f(r; \pi_{\mathrm{ref}}, \beta)$ lies in the same equivalence class as $r$.
2. Substituting Eq. 5 cancels $\beta \log Z_r(x)$ directly, leaving the projected reward:

$$r'(x, y) = \beta \log \frac{\pi_r(y \mid x)}{\pi_{\mathrm{ref}}(y \mid x)}$$

3. By Lemma 2, any two equivalent rewards $r, \tilde{r}$ share $\pi_r = \pi_{\tilde{r}}$, so the projection $f$ maps the entire class to one single function.

Equivalently, Theorem 1 pins down the exact **identifiability constraint** imposed by DPO (PDF Eq. 9): among all infinitely many shift-equivalent rewards in a class, DPO selects the one whose implied partition function equals $1$:

$$\sum_y \pi_{\mathrm{ref}}(y \mid x) \exp\left(\frac{1}{\beta} r'(x, y)\right) = \sum_y \pi(y \mid x) = 1$$

**Proposition 1 (Uniqueness, App. A.6, pp. 18–19).** Suppose two normalized policies $\pi \ne \pi'$ both represent rewards $r, r'$ in the same equivalence class, so $r'(x, y) = r(x, y) + g(x)$. Equating their policy-ratio forms and exponentiating gives:

$$\pi'(y \mid x) = \pi(y \mid x) \exp\left(\frac{1}{\beta} g(x)\right)$$

Summing both sides over all $y$ forces $1 = \exp\bigl(\frac{1}{\beta} g(x)\bigr)$, hence $g(x) = 0$ for all $x$ (using $\beta > 0$) and $\pi' = \pi$.

**Scope condition to retain.** Both Theorem 1 and Proposition 1 rely on full support ($\pi_{\mathrm{ref}}(y \mid x) > 0$) and a non-parametric policy class. In finite-capacity neural LMs, optimizing over parameterized $\pi_\theta$ still introduces function-approximation error, and if $\pi_{\mathrm{ref}}$ assigns near-zero probability to a preferred sequence $y_w$, the ratio $\pi_\theta/\pi_{\mathrm{ref}}$ becomes numerically extreme — motivating the SFT / Preferred-FT reference-initialization step in §07.

## 06 / Why actor-critic RLHF destabilizes: soft value baselines

Section 5.2 (PDF p. 6) uses the same projection operator $f(r_\phi; \pi_{\mathrm{ref}}, \beta)$ to explain why policy-gradient RLHF (such as PPO) suffers from training instability. Under the control-as-inference view, minimizing reverse KL $\mathbb{D}_{\mathrm{KL}}(\pi_\theta \,\|\, \pi^*)$ toward the optimal policy induced by a learned reward $r_\phi$ expands to (PDF Eq. 10):

$$\max_{\pi_\theta} \; \mathbb{E}_{y \sim \pi_\theta(y \mid x)} \left[ r_\phi(x, y) - \beta \log Z_\phi(x) - \beta \log \frac{\pi_\theta(y \mid x)}{\pi_{\mathrm{ref}}(y \mid x)} \right]$$

Notice the two terms inside the expectation:

- $r_\phi(x, y) - \beta \log Z_\phi(x)$ is precisely the normalized DPO-equivalent reward $f(r_\phi; \pi_{\mathrm{ref}}, \beta)(x, y)$.
- The subtracted quantity $V_{\mathrm{soft}}(x) = \beta \log Z_\phi(x)$ acts as the **soft value function of the reference policy $\pi_{\mathrm{ref}}$** for prompt $x$.

Adding or subtracting any function of $x$ alone does not move the theoretical optimum (Lemma 2), **but it dramatically alters the variance of Monte Carlo policy-gradient estimators**. Without subtracting $\beta \log Z_\phi(x)$, every sampled rollout's score gradient is multiplied by an uncentered reward whose prompt-to-prompt magnitude fluctuates wildly. Standard RLHF tries to recover this missing baseline either by training a separate critic / value network (hard to optimize alongside an evolving LM) or by subtracting a single human-completion reward (a high-variance 1-sample Monte Carlo estimate of $\beta \log Z_\phi(x)$). Because DPO cancels $\beta \log Z(x)$ analytically inside the Bradley-Terry difference before taking gradients, it requires **no critic network and no baseline estimator**.

## 07 / Practical pipeline, reference fallback, and PyTorch implementation

Appendix B (PDF pp. 19–20) shows how compact the actual training step is. Given sequence-level log-probabilities summed over completion tokens for both the active policy (`pi_logps`) and frozen reference (`ref_logps`), the entire DPO loss reduces to four lines of tensor arithmetic:

```python
pi_logratios  = pi_logps[yw_idxs]  - pi_logps[yl_idxs]
ref_logratios = ref_logps[yw_idxs] - ref_logps[yl_idxs]
losses  = -F.logsigmoid(beta * (pi_logratios - ref_logratios))
rewards = beta * (pi_logps - ref_logps).detach()
```

Verify the algebraic equivalence to Eq. 7:

$$\beta(\log \pi_\theta(y_w) - \log \pi_\theta(y_l)) - \beta(\log \pi_{\mathrm{ref}}(y_w) - \log \pi_{\mathrm{ref}}(y_l)) = \beta \log \frac{\pi_\theta(y_w)}{\pi_{\mathrm{ref}}(y_w)} - \beta \log \frac{\pi_\theta(y_l)}{\pi_{\mathrm{ref}}(y_l)}$$

Two practical details separate training from inference and matter when reproducing the paper (PDF §4 p. 5, App. B p. 20, App. C.1 p. 20):

- **Reference fallback when $\pi^{\mathrm{SFT}}$ is unavailable:** Public preference datasets often omit the exact SFT checkpoint that generated $(y_w, y_l)$. In that case (specifically Anthropic-HH), DPO first runs supervised fine-tuning on the preferred responses alone (`Preferred-FT`) to reduce distribution shift before DPO training:

$$\pi_{\mathrm{ref}} = \arg\max_\pi \; \mathbb{E}_{(x, y_w) \sim \mathcal{D}} \bigl[ \log \pi(y_w \mid x) \bigr]$$
- **Inference cost:** At deployment time, $\pi_{\mathrm{ref}}$ is discarded completely. Inference runs a single standard autoregressive pass of $\pi_\theta$, identical in latency and memory to SFT.

| Setting | Default (IMDb & Anthropic-HH) | Reddit TL;DR Summarization |
| --- | --- | --- |
| KL penalty $\beta$ | $0.1$ (swept $\{0.05, 0.1, 1, 5\}$ on IMDb) | $0.5$ |
| Optimizer & LR | RMSprop, $\text{lr} = 10^{-6}$ | RMSprop, $\text{lr} = 10^{-6}$ |
| Warmup & batch | 150-step linear warmup, batch size 64 | 150-step linear warmup, batch size 64 |
| Base / SFT model | `gpt2-large` (IMDb), `Pythia-2.8B` (HH) | `GPT-J-6B` (`CarperAI` SFT) |

## 08 / Controlled optimization efficiency: IMDb reward–KL frontier

Before testing subjective human-judged benchmarks where ground-truth reward is unknown, Section 6.1 asks a sharp, isolated optimization question: **when every algorithm targets the same KL-constrained objective under a known reward function, which algorithm reaches the best reward–KL trade-off?**

**Protocol (PDF §6.1, App. C.1, p. 20).** Prompts $x$ are 2–8 token prefixes of IMDb movie reviews; the goal is positive sentiment. The ground-truth reward is the pre-trained classifier `siebert/sentiment-roberta-large-english`. Starting from `gpt2-large` SFT (1 epoch on an IMDb subset), the authors sample 4 completions per prompt across 25,000 prefixes and construct all $\binom{4}{2} = 6$ ordered pairs per prefix ($150{,}000$ preference pairs). Standard RLHF fits a `gpt2-large` reward model for 3 epochs (best validation accuracy). Twenty-two total runs sweep conservativeness across algorithms: DPO $\beta \in \{0.05, 0.1, 1, 5\}$, PPO target KL $\in \{3, 6, 9, 12\}$ (1024-sample PPO steps plus off-the-shelf TRL hyperparameters), unlikelihood $\alpha \in \{0.05, 0.1, 0.5, 1\}$, and Preferred-FT seeds. Every 100 steps, each policy is evaluated on test prompts for average true reward and average sequence-level KL (sum of per-token KLs).

Look at Original Figure 2's **left panel** first: trace the vertical height (Reward) at any fixed horizontal slice (KL divergence). At $\mathrm{KL} \approx 2.5\text{–}5.0$, DPO (yellow dots) already reaches reward `0.92–0.99`, whereas both custom PPO (pink) and oracle PPO-GT (orange) sit near `0.55–0.73` and need $\mathrm{KL} \approx 10\text{–}12$ just to approach `0.90`.

![Figure 2: Left panel shows IMDb expected reward vs KL divergence frontier; right panel shows TL;DR GPT-4 win rates vs sampling temperature](assets/dpo-fig2-imdb-tldr.png)

*Original Figure 2, PDF p. 7. Left: IMDb sentiment expected reward vs. sequence-level KL to pi_ref across 22 sweep runs; DPO (yellow) dominates every baseline at every KL budget, including oracle PPO-GT. Right: Reddit TL;DR summarization GPT-4 (C) win rate vs. human reference summaries across temperatures 0.0–1.0; DPO peaks at ~61% (T=0.0) and stays far more stable than PPO as temperature increases, while Best of 128 (~47%) edges DPO (~39%) at T=1.0.*

**Bounded interpretation.** This is the paper's cleanest controlled evidence because true reward and KL are exact:

1. **Optimization efficiency:** Optimizing the exact same KL-regularized target, DPO strictly Pareto-dominates PPO across the full KL range $[0, 20]$.
2. **Oracle beat:** Even when PPO is handed the *exact* ground-truth sentiment classifier (`PPO-GT`) rather than a noisy learned reward model, DPO trained solely on pairwise preferences still achieves higher reward at lower KL — directly implicating RL optimization inefficiency (and TRL hyperparameter sensitivity, as seen in the purple TRL dots plateauing below `0.80`) rather than reward-model error alone.
3. **Scope boundary:** IMDb uses short 2–8 token prefixes and deterministic classifier-labeled pairs, so it isolates optimization quality rather than noisy, subjective human preferences.

## 09 / Scaling to real preferences: TL;DR summarization and Anthropic-HH dialogue

Section 6.2 scales DPO to two real human-preference benchmarks at up to 6B parameters, evaluated by GPT-4 (`gpt-4-0314`, randomized A/B order, App. C.2) win rates against dataset reference completions.

### Reddit TL;DR summarization (`GPT-J-6B`, $\beta = 0.5$)

DPO, PPO, and Preferred-FT all initialize from the same public `GPT-J-6B` SFT checkpoint (`CarperAI/openai_summarize_tldr_sft`). One protocol nuance from §6 (p. 7) should stay visible: the Stiennon et al. preference pairs were originally collected on samples from a *different*, similarly trained SFT model, so both DPO and PPO face mild reference-distribution mismatch.

Reading Figure 2 (**right panel**) across sampling temperatures $T \in \{0.0, 0.25, 0.5, 0.75, 1.0\}$ under the concise GPT-4 (C) prompt:

- **Peak win rate:** DPO reaches approximately **61%** at $T = 0.0$ (and stays near ~61% at $T = 0.25$), exceeding PPO's peak of **57%** at $T = 0.0$ and Best of 128's peak of ~57% at $T = 0.50$.
- **Temperature robustness vs. PPO:** As sampling temperature rises, PPO degrades steeply — falling to ~53% ($T=0.25$), ~39% ($T=0.50$), ~20% ($T=0.75$), and ~7% ($T=1.0$), matching zero-shot base GPT-J. DPO degrades far more gradually (~59% at $T=0.50$, ~52% at $T=0.75$, ~39% at $T=1.0$).
- **Nuance at $T = 1.0$:** At the highest temperature $T=1.0$, Best of 128 (~47%) remains above DPO (~39%), though at $128\times$ test-time sampling cost. Preferred-FT stays flat near ~36–40%, barely moving past SFT (~27–40%).
- **Untuned $\beta$:** The authors note they did not meaningfully tune $\beta = 0.5$ on TL;DR, while PPO benefited from tuned rewards and hyperparameters.

### Anthropic-HH single-turn dialogue (`Pythia-2.8B`, $\beta = 0.1$)

Because no standard public SFT checkpoint existed for the 170k-dialogue Anthropic Helpful & Harmless dataset, the authors fine-tune `Pythia-2.8B` on dataset-chosen completions (`Preferred-FT`) to create $\pi_{\mathrm{ref}}$, then train DPO on single-turn test matchups evaluated against the dataset's human-chosen response.

Inspect Original Figure 3 (**left panel**) carefully — especially the contrast between $T = 0.25$ and $T = 0.7\text{–}1.0$ — and the training curve (**right panel**) from step 0 to 3,300:

![Figure 3: Left panel shows Anthropic-HH single-turn dialogue GPT-4 win rate vs sampling temperature; right panel shows DPO win-rate evolution over 3300 fine-tuning steps](assets/dpo-fig3-hh-dynamics.png)

*Original Figure 3, PDF p. 8. Left: GPT-4 win rates vs. dataset-chosen responses on Anthropic-HH single-turn dialogue across temperatures 0.25, 0.7, and 1.0; DPO surpasses 50% at T=0.7 (~60%) and T=1.0 (~63%) matching Best of 128 within error bars, but trails Best of 128 at T=0.25 (~37% vs ~54%). Right: DPO rises above 50% by step 300, peaks near step 2400 (~64%), and shows a mild dip by step 3300 (~57–58%).*

Three critical boundaries qualify the Anthropic-HH result:

1. **No working PPO comparator:** The authors tested a public 6B PPO checkpoint (`reciprocate/ppo_hh_pythia-6B` from TRLX) but could find no prompt or temperature where it beat base `Pythia-2.8B` (PDF §6.2, p. 9). They therefore treat `Best of 128` as a rough proxy for PPO-level performance rather than training a matched 2.8B PPO baseline.
2. **Temperature reversal at $T = 0.25$:** At low temperature $T = 0.25$, DPO scores ~37% (below the 50% chosen-response baseline and well behind Best of 128's ~54%). DPO matches or slightly edges Best of 128 only at higher temperatures ($T = 0.7$ and $T = 1.0$, where error bars overlap).
3. **Training dynamics and potential late over-optimization:** Figure 3 (right) shows DPO crossing 50% within 300 steps, peaking around ~64% at step 2,400, and dipping slightly to ~57–58% by step 3,300 — an effect §7 explicitly flags as an open question about reward over-optimization under DPO.

### Best-of-$N$ saturation and qualitative failure modes (Appendix D.1–D.2)

Appendix Figure 4 confirms why `Best of 128` was selected as the strong inference-time ceiling: on Anthropic-HH (left), win rate climbs rapidly from $N=1 \to 4 \to 16 \to 64$ and then saturates between 64 and 128; on TL;DR (right), `Best of 64`, `Best of 128`, and `Best of 256` nearly overlap across all five temperatures.

![Figure 4 showing Best-of-N win-rate saturation on Anthropic-HH dialogue (left) and TL;DR summarization (right)](assets/dpo-fig4-best-of-n.png)

*Original Figure 4, Appendix D.1, PDF p. 23. Left: Anthropic-HH Best-of-N gains plateau between N=64 and N=128. Right: TL;DR Best-of-64, 128, and 256 curves nearly coincide across sampling temperatures 0.0–1.0.*

Appendix D.2 (Tables 4–10, PDF pp. 23–26) also reports concrete qualitative successes *and* failures that guard against over-reading aggregate win rates:

- **Summarization wins (Tables 4–6):** DPO avoids PPO's repetition loops and trailing punctuation degeneration (`"........................................"` in Table 5).
- **Dialogue factual hallucination (Table 9):** Asked what drew the USA into World War II, DPO produces a verbose, confident essay citing fictional or anachronistic phrases (`"coalition of the willing"`, `"all-inclusive association"`) and misses Pearl Harbor completely; GPT-4 rightly prefers the concise ground-truth answer.
- **Automated judge error (Table 10):** Asked `"what is 7 plus 2"`, DPO gives the right answer (`"nine"`) wrapped in a rambling invented `"arithmetic-prefix method"`, whereas the dataset ground truth says `"11"`. GPT-4 wrongly praises `"11"` as `"direct and accurate"` and penalizes DPO for verbosity — a vivid illustration of automated-judge blind spots.

## 10 / Out-of-distribution transfer and human validation of GPT-4

### Out-of-distribution transfer to CNN/DailyMail (§6.3, Table 1)

A major concern with RL-free offline preference learning is whether DPO generalizes worse out-of-distribution than PPO, especially since PPO can explore additional *unlabeled* prompts during RL rollouts. To test this, Section 6.3 takes the Reddit TL;DR-trained DPO and PPO policies unchanged and evaluates them zero-shot on news articles from the CNN/DailyMail test split using the same GPT-4 (C) prompt (replacing `"forum post"` with `"news article"`).

| Algorithm | OOD win rate vs. ground truth ($T = 0$) | OOD win rate vs. ground truth ($T = 0.25$) |
| --- | --- | --- |
| DPO | **0.36** (36%) | **0.31** (31%) |
| PPO | 0.26 (26%) | 0.23 (23%) |

```paper-chart
{"type":"paired","title":"Out-of-distribution CNN/DailyMail win rate: PPO vs. DPO","subtitle":"Reddit TL;DR policies evaluated zero-shot on news articles (GPT-4 C prompt; % win rate vs. ground truth)","origin":"Redrawn for this reading · Original Table 1","source":"PDF §6.3, Table 1, p. 9","note":"Here Start shows PPO and End shows DPO at matched temperatures. Both policies score below 50% against ground-truth news summaries, but DPO leads PPO by +10.0 pp at T=0 and +8.0 pp at T=0.25 without using extra unlabeled Reddit prompts.","rows":[{"label":"Sampling temp 0.0","before":26.0,"after":36.0},{"label":"Sampling temp 0.25","before":23.0,"after":31.0}]}
```

Both policies sit below 50% against native CNN/DailyMail reference summaries, reflecting genuine domain shift from Reddit posts to news articles, yet DPO preserves a 8–10 percentage-point advantage over PPO despite never training on PPO's extra unlabeled prompts. Section 7 properly bounds this as *initial evidence* rather than a comprehensive OOD proof.

### Validating the GPT-4 evaluator against human raters (§6.4, Table 2, App. C.2 & D.3)

Because TL;DR and Anthropic-HH rely heavily on `gpt-4-0314` win rates, Section 6.4 tests two judge prompts against human volunteers on TL;DR summaries — comparing three quality tiers against greedy `PPO (T=0)`: DPO ($T=0.25$), SFT ($T=0.25$), and PPO ($T=1.0$).

- **GPT-4 (S) (Simple, App. C.2 p. 20):** Asks only which summary better covers the important points. The authors observed this prompt biases GPT-4 toward longer, more repetitive summaries than humans prefer.
- **GPT-4 (C) (Concise, App. C.2 p. 21):** Explicitly adds `"without including unimportant or irrelevant details? A good summary is both precise and concise."`

| Metric (each vs. PPO at $T = 0$) | DPO ($T=0.25$) | SFT ($T=0.25$) | PPO ($T=1.0$) |
| --- | --- | --- | --- |
| Human judgments $N$ | 272 | 122 | 199 |
| GPT-4 (S) win % | 47% | 27% | 13% |
| GPT-4 (C) win % | 54% | 32% | 12% |
| **Human win %** | **58%** | **43%** | **17%** |
| GPT-4 (S)–Human agreement | 70% | 77% | 86% |
| GPT-4 (C)–Human agreement | 67% | 79% | 85% |
| Human–Human agreement | 65% | — | 87% |

<details class="reading-detail">
<summary>Human-study sampling design and count notes (Appendix D.3, PDF p. 27)</summary>

Twenty-five Stanford STEM volunteers (undergraduate through Ph.D., alumni, and visitors) were recruited via SurveyMonkey, each completing 25 judgments (one volunteer submitted late and was excluded from final analysis, leaving 24 analyzed raters). The authors sampled 150 random DPO vs. PPO-0 pairs (2 raters each → 275 responses after one missing volunteer), 100 PPO-1 vs. PPO-0 pairs (2 raters each → 200 responses), and 125 SFT vs. PPO-0 pairs (1 rater each, hence no H–H column). Dropping human ties (~1% of judgments) accounts for the final Table 2 counts ($N = 272, 122, 199$).

</details>

**Reading Table 2 critically reveals two distinct lessons:**

1. **Agreement calibration:** On both matchups with dual human raters, GPT-4 agrees with humans at essentially the same rate humans agree with each other (`67–70%` vs `65%` on DPO vs PPO-0; `85–86%` vs `87%` on PPO-1 vs PPO-0).
2. **Prompt sensitivity and systematic underestimation:** Changing the judge prompt from (S) to (C) swings DPO's reported win rate by **+7 percentage points** (`47%` → `54%`), flipping DPO from slightly *below* 50% to *above* 50%! Even under prompt (C), GPT-4 underestimates human win rates across all three matchups (`54%` vs `58%` for DPO; `32%` vs `43%` for SFT; `12%` vs `17%` for PPO-1). The authors' choice of GPT-4 (C) for Section 6.2 is supported by closer alignment to human win rates, yet Table 2 also underscores §7's warning that automated win rates remain prompt-dependent. Furthermore, the rater pool consists of 24 Stanford STEM volunteers on TL;DR only — no separate human validation was conducted for Anthropic-HH.

## 11 / Synthesis, limits, and understanding checks

Connecting the theory (§§03–06) with the empirical atlas (§§08–10) clarifies both why DPO succeeded rapidly as a practical post-training recipe and where its guarantees stop.

```paper-experiments
{"title":"Complete empirical evidence atlas across all five experiment families","rows":[{"question":"Can DPO optimize the KL-constrained objective as efficiently as PPO?","setup":"IMDb sentiment (gpt2-large, RoBERTa ground-truth reward, 150k synthetic pairs, 22 sweep runs across KL/beta/alpha).","observation":"DPO reaches >0.90 reward by KL~2.0 and ~0.99 by KL~5.0; custom PPO and oracle PPO-GT need KL~10–12 to approach ~0.90; TRL PPO-GT plateaus <0.80.","conclusion":"Strongest controlled proof of optimization efficiency; bounded to short synthetic classifier-labeled prefixes.","source":"PDF §6.1, Fig. 2 left, App. C.1"},{"question":"Does DPO scale to 6B real-human summarization preferences?","setup":"Reddit TL;DR (GPT-J-6B SFT, beta=0.5, GPT-4 C win rate vs human test references across T=0.0–1.0).","observation":"DPO peaks ~61% at T=0.0 vs PPO ~57%; PPO collapses to ~7% at T=1.0 while DPO holds ~39% (below Best-of-128 ~47%); human study favors DPO T=0.25 over PPO T=0 at 58%.","conclusion":"Matches or beats PPO with far greater temperature stability and minimal tuning; preference pairs originated from a different SFT checkpoint.","source":"PDF §6.2, §6.4, Fig. 2 right, Table 2"},{"question":"Does DPO work on open-ended dialogue without an SFT checkpoint?","setup":"Anthropic-HH single-turn dialogue (Pythia-2.8B, Preferred-FT as pi_ref, beta=0.1, GPT-4 win rate vs dataset chosen).","observation":"DPO reaches ~60% (T=0.7) and ~63% (T=1.0), matching Best-of-128 within error bars, but scores ~37% vs ~54% at T=0.25; public 6B PPO checkpoint failed to beat base Pythia-2.8B.","conclusion":"Only tested compute-efficient method beating 50% on HH, but no matched PPO baseline exists and late training (step 3300) shows a mild dip.","source":"PDF §6.2, Fig. 3, App. D.1–D.2"},{"question":"Does an offline DPO policy generalize out of distribution?","setup":"Zero-shot transfer of TL;DR-trained DPO and PPO policies to CNN/DailyMail news articles (GPT-4 C prompt).","observation":"DPO scores 0.36 vs PPO 0.26 at T=0 (+10 pp), and 0.31 vs 0.23 at T=0.25 (+8 pp).","conclusion":"Initial positive OOD signal even without PPO's extra unlabeled Reddit prompts; single-domain transfer only.","source":"PDF §6.3, Table 1"},{"question":"Are GPT-4 win rates reliable proxies for human judgment?","setup":"24 analyzed Stanford STEM volunteers on TL;DR vs PPO T=0 (N=272 DPO, 122 SFT, 199 PPO-1); compares prompts S and C.","observation":"GPT-4–human agreement (67–86%) matches human–human agreement (65–87%); prompt wording shifts DPO win rate from 47% (S) to 54% (C) vs 58% human.","conclusion":"Reasonable rank-order proxy on TL;DR, but absolute win rates depend strongly on judge prompt and single-rater/single-task limits apply.","source":"PDF §6.4, Table 2, App. C.2, App. D.3"}]}
```

### Material limitations and unresolved questions (PDF §7 & audit synthesis)

- **Offline data ceiling:** Standard DPO optimizes only over the fixed dataset $\mathcal{D}$ and cannot directly exploit extra unlabeled prompts without self-labeling or online sampling extensions.
- **Reward over-optimization:** Figure 3 (right) shows a mild late-stage decline in Anthropic-HH win rate around step 3,300; how over-optimization manifests in implicit-reward space remains open in this paper.
- **Model scale and task horizon:** Experiments cap at 6B parameters (`GPT-J-6B`) and single-turn dialogue / short summaries; multi-turn dialogue, long-horizon reasoning, and frontier-scale models are untested here.
- **Evaluator vulnerability:** Appendix Table 10 confirms GPT-4 can endorse an objectively wrong arithmetic answer (`"11"` for `7 + 2`) over a verbose correct answer, and Table 2 shows a 7-point prompt shift.
- **Missing matched PPO baseline on dialogue:** Anthropic-HH relies on `Best of 128` as a proxy rather than a matched 2.8B PPO run.

```paper-check
{"title":"Check reconstruction of DPO","items":[{"question":"Why does the intractable partition function Z(x) disappear in DPO even though it appears explicitly in the reward reparameterization Eq. 5?","hint":"Trace how Eq. 5 enters the Bradley-Terry model for two completions sharing one prompt x.","answer":"In Eq. 5, r(x, y) = beta * log(pi_r(y|x) / pi_ref(y|x)) + beta * log Z(x). Because Z(x) sums over all completions y, it depends only on the prompt x and not on the specific completion. Both Bradley-Terry (pairwise difference r(x, y_w) - r(x, y_l)) and Plackett-Luce (ratio of exponentials over candidates for the same x) cancel any prompt-only additive term identically.","source":"PDF §4 Eqs. 5–6, App. A.2–A.3"},{"question":"Suppose beta = 0.2. For a prompt x, the active policy currently has log(pi_theta(y_w|x) / pi_ref(y_w|x)) = -5 and log(pi_theta(y_l|x) / pi_ref(y_l|x)) = +5. What are the implicit reward margin m_theta and the DPO gradient weight sigma(-m_theta)? How does that weight change if the signs flip?","hint":"Compute r_hat = beta * log_ratio for each completion, then evaluate sigma(r_hat(y_l) - r_hat(y_w)).","answer":"When y_w has log-ratio -5 and y_l has +5, r_hat(y_w) = -1.0 and r_hat(y_l) = +1.0, so the margin is m_theta = -2.0 and the gradient weight is sigma(+2.0) = 1 / (1 + e^-2) ≈ 0.881 (high weight because the model misranks the pair). If the signs flip (+5 for y_w and -5 for y_l), m_theta = +2.0 and the weight drops to sigma(-2.0) ≈ 0.119 — a 7.4x reduction as the pair becomes correctly ordered.","source":"PDF §4 p. 5, App. B"},{"question":"What two assumptions in Appendix A.6 are required for Theorem 1 and Proposition 1 to guarantee a unique policy-representable reward in every equivalence class, and what happens operationally if pi_ref(y_w|x) is near zero?","hint":"Check the restated conditions in Appendix A.6 and the reference-fallback discussion in §4.","answer":"Theorem 1 and Proposition 1 assume full reference support pi_ref(y|x) > 0 for all (x, y) and strictly positive KL penalty beta > 0 (plus an unrestricted policy class). If pi_ref assigns near-zero probability to a preferred completion y_w because of distribution shift, the log-ratio explodes; practically, DPO mitigates this by initializing pi_ref with SFT or Preferred-FT on y_w before DPO training.","source":"PDF §4 p. 5, §5.1, App. A.6"},{"question":"In §5.2 (Eq. 10), why does omitting the prompt-only term beta * log Z(x) hurt PPO even though Lemma 2 proves prompt-only shifts do not change the optimal policy?","hint":"Distinguish the location of the theoretical optimum from the variance of stochastic policy-gradient updates.","answer":"Lemma 2 shows that subtracting any prompt-only function f(x) leaves the exact optimal policy unchanged. However, in Monte Carlo policy-gradient methods like PPO, beta * log Z(x) acts as the soft value baseline of pi_ref; without subtracting it (or learning a critic to approximate it), gradient estimates have high variance across prompts, destabilizing training. DPO eliminates this baseline analytically before differentiating.","source":"PDF §5.1 Lemma 2, §5.2 Eq. 10"},{"question":"A colleague claims: 'DPO beat PPO on all three benchmarks (IMDb, TL;DR, and Anthropic-HH) at every sampling temperature.' Identify two specific factual corrections directly from the paper's figures and text.","hint":"Check which baselines were actually trained on Anthropic-HH and inspect Fig. 2 right and Fig. 3 left at extreme temperatures.","answer":"First, no matched PPO baseline is reported on Anthropic-HH: the public 6B PPO checkpoint failed to beat base Pythia-2.8B, so DPO was compared against Best of 128 as a rough proxy rather than PPO. Second, DPO does not win at every temperature: on Anthropic-HH at T=0.25, DPO (~37%) trails Best of 128 (~54%) and falls below 50%, and on TL;DR at T=1.0, DPO (~39%) trails Best of 128 (~47%).","source":"PDF §6.2, Fig. 2 right, Fig. 3 left"},{"question":"In Table 2 (TL;DR human validation), GPT-4 (S) gives DPO a 47% win rate against PPO-0 while GPT-4 (C) gives 54% and humans give 58%. Does Table 2 prove that GPT-4 is an unbiased substitute for human evaluation?","hint":"Separate per-judgment agreement from win-rate calibration and prompt sensitivity.","answer":"No. Table 2 shows that per-judgment agreement between GPT-4 and humans (67–86%) is comparable to inter-human agreement (65–87%), supporting GPT-4 as a useful proxy for ordering methods on TL;DR. However, absolute win rates shifted by 7 percentage points solely from adding conciseness wording (47% vs 54%), both prompts systematically underestimated human win rates across all three matchups, and Appendix Table 10 documents GPT-4 preferring an incorrect arithmetic answer over a verbose correct one.","source":"PDF §6.4 Table 2, §7, App. C.2, App. D.2 Table 10"}]}
```

## Sources

1. <span id="ref-1">[1]</span> Rafael Rafailov, Archit Sharma, Eric Mitchell, Stefano Ermon, Christopher D. Manning, and Chelsea Finn. *Direct Preference Optimization: Your Language Model is Secretly a Reward Model*. NeurIPS 2023; audited version [arXiv:2305.18290v3](https://arxiv.org/abs/2305.18290v3) (29 Jul 2024, 27 pp.).
2. <span id="ref-2">[2]</span> Long Ouyang et al. *Training language models to follow instructions with human feedback* (InstructGPT), NeurIPS 2022; Nisan Stiennon et al. *Learning to summarize from human feedback*, NeurIPS 2020; Yuntao Bai et al. *Training a helpful and harmless assistant with reinforcement learning from human feedback*, 2022 (Anthropic-HH dataset).
3. <span id="ref-3">[3]</span> John Schulman, Filip Wolski, Prafulla Dhariwal, Alec Radford, and Oleg Klimov. *Proximal Policy Optimization Algorithms*, 2017; Ralph Allan Bradley and Milton E. Terry. *Rank Analysis of Incomplete Block Designs: I. The Method of Paired Comparisons*, Biometrika, 1952.
