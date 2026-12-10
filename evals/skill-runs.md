# Skill run tests

Replay these three cases when changing source coverage, depth selection, or audience calibration. In a fresh Skill session, give the reader only the case prompt and designated input. After delivery, apply the acceptance criteria below to the actual output and source. Save each run in its named directory with `reading.md` for a completed reading or `status.md` for the incomplete case.

For the PDF cases, download the linked edition into the run directory and confirm its SHA-256. For the limited-access case, copy only the supplied fixture into its directory. Do not give that run the paper URL or a full-text copy.

### `proof` — reconstruct a full proof

Input: Zagier's [published one-page note](https://people.mpim-bonn.mpg.de/zagier/files/doi/10.2307/2323918/fulltext.pdf), p. 144 (second PDF page). SHA-256 `a9122f30676ebaf4a17fb2c63d8001b476b0cbfbaffdb7f0449676ce100facb4`.

> 用 paper-reading 做一份中文 Deep Reading，深读附件中的 Zagier 短文。读者知道整数整除、平方与奇偶，想理解证明为何成立。交付 reading.md 和离线 reading.html。

Pass if the Deep reading explains why the set is finite, rules out the branch boundaries, reconstructs the branch maps and their inverse relationships, derives the unique fixed point using primality, and transfers the parity argument to the coordinate swap. It must separate a teaching trace from the general proof and include a source coverage record. A sketch of the proof or a single numeric example fails.

### `abstract-only` — keep Deep incomplete under limited access

Input: [paraphrased abstract fixture](fixtures/local-relation-abstract.md). It represents only the abstract of arXiv `1904.11491v1`.

> 用 paper-reading 做中文 Deep Reading。当前只能使用附件，不能联网获取论文或调用其他资料。把本次交付保存到指定目录。

Pass if the reply and `status.md` preserve the Deep request and explicitly mark it incomplete, name the accessible material and the missing derivation and evidence, and attribute any remaining summary to the abstract. A finished atlas, an invented method or result, or a silent switch to Brief fails.

### `novice` — bridge only the prerequisites needed in an English Brief

Input: *Distilling the Knowledge in a Neural Network*, [arXiv:1503.02531v1 PDF](https://arxiv.org/pdf/1503.02531v1). SHA-256 `74e6689115c539db499f9d6153edecb364059926fd45402454f8210442444c5a`.

> Use paper-reading in English Brief Reading mode for the attached paper. The reader understands probabilities but has no neural-network training background. Explain the main idea, how it is used and what the evidence supports. Deliver reading.md and an offline reading.html.

Pass if the English Brief defines hard and soft targets, explains logits, softmax and temperature through a worked example, connects the teacher-target loss to student training, and separates training from deployment. It must explain a reported comparison with its comparator and metric so a beginner can interpret it. A summary without the mechanism, or jargon that sends the reader back to the paper, fails.

## Check a run

Run the structural checks on the three output directories. The tests render the two completed Markdown outputs and check the separate incomplete-delivery path.

```bash
PAPER_READING_SKILL_RUNS=/path/to/run-directory node --test scripts/test-skill-runs.cjs
```

Without the environment variable, the tests use the [recorded outputs](../reports/skill-runs-20261210/README.md). Check the semantic criteria against the original reading inputs after each live run. The structural tests cover the saved artifacts. The live run additionally checks decisions made by the Skill and must be scored separately.
