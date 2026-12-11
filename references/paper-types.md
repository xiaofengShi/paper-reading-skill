# Paper-type routes for a reading atlas

Choose the paper's dominant contribution before selecting views. Mixed papers can combine routes. Any global or evidence view should expose the paper's actual structure rather than impose a model-training pipeline.

| Type | Global view | Detail views and reading emphasis |
|---|---|---|
| Empirical ML / systems | Problem → system idea → method → evidence | Training/inference flow, objective and critical modules, dataset/metric/control matrix, compute and protocol boundaries |
| Agent system | User task → agent/environment loop → outcome | Tools, harness, state, feedback, context/token budget, failure modes; keep training and inference paths distinct |
| Benchmark | Constructed task universe → measurement claim | Data creation and filtering flow, annotation/verifier, leakage controls, metric and coverage matrix; model rankings are a use of the benchmark |
| Dataset | Source → selection → transformation → release | Provenance, licensing, deduplication, quality checks, splits, utility experiment at comparable scale |
| Theory | Definitions/assumptions → lemmas → theorem | Proof dependency graph, worked example, boundary cases; experimental evidence categories do not replace proof validity |
| Survey | Central question → taxonomy branches → representative work | Comparison axes, cross-links and uncovered regions; avoid a fake single-method flow |
| Engineering post / Playbook / Postmortem | Problem or scaling constraint → design decisions & rules → failure modes → operational limits | Concrete workflows, configuration/artifact boundaries, rollback/verification loops, and explicit evidence grade (anecdote, internal observation, production metric, or controlled test); do not invent equations, boolean truth tables, or ungrounded optimization models for qualitative practices |

For a large technical report, distinguish whole-system results from controlled component studies; use separate views only where the global explanation becomes too dense. For an engineering post or playbook without formal math or benchmarks, keep the reading proportional to the source's actual substance and concentrate depth on decision trade-offs, failure modes, and adoption preconditions.
