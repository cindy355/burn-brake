# Burn Brake measured sampled-quality benchmark

Run started at `2026-12-26T01:56:52.459Z` UTC. Inference used the official Nebius Token Factory Serverless API with synthetic workloads. The earlier [full-gate rollback](live-report.md) remains separately reproducible from the recorded evidence.

## Observed results

| Scenario | Sampled / post-brake tasks | Sample checks | Routed total including checks | Matched all-Super VL control | Net savings | Routed answers correct | Control answers correct |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Long context | 3/18 | US$0.00282510 | US$0.01111032 | US$0.01805700 | US$0.00694668 (38.5%) | 17/22 | 22/22 |
| Bounded runaway loop | 2/8 | US$0.00004320 | US$0.00021372 | US$0.00030780 | US$0.00009408 (30.6%) | 15/15 | 15/15 |
| Multi-agent burst | 3/9 | US$0.00115860 | US$0.00307032 | US$0.00471450 | US$0.00164418 (34.9%) | 12/15 | 15/15 |

The routing policy checks the first eligible task after downgrade and then one per fixed block (six tasks for long context, four for polling, three for concurrent agents). The policy compares the Lightning response and a Super VL reference with the same fixed answer. A mismatch restores Super VL for later tasks and returns the sampled premium answer. The table reports exact-answer accuracy for all tasks using synthetic ground truth. Some unsampled Lightning responses failed the answer format.

- Long context, replay step 7. Super VL 100.0%, Lightning 66.7% across 3 sampled tasks. Later eligible tasks used Super VL.

The all-Super VL comparison uses actual Super VL responses for the identical prompts and settings. Premium workload and sampled-reference calls are reused as control results when available. Sequential runs and repeated prompts can warm provider caches, so the comparison uses the returned cached-token counts in the observed order. Routed scenarios total **US$0.01439436** including their quality checks, compared with **US$0.02307930** for matched control work. Net savings total **US$0.00868494 (37.6%)**. Separate benchmark-only requests cost **US$0.01188150**. The total measured token fee for all **83 calls**, including those separate calls and the image call, is **US$0.02637576**. Conservative combined preflight reservation **US$0.48759216**, hard ceiling **US$0.49**, personal payment **US$0**.

| Model | USD per 1M uncached input | Cached input | Output |
| --- | ---: | ---: | ---: |
| `nvidia/Nemotron-3.5-Super-VL` | 0.30 | 0.06 | 0.90 |
| `nvidia/Nemotron-3_5-Lightning` | 0.06 | 0.03 | 0.24 |

Fee = uncached input × its rate + cached input × its rate + output × its rate, with the rates divided by one million. [Official model catalog](https://tokenfactory.nebius.com/api/public/models_info) · [Nebius cached token billing](https://docs.tokenfactory.nebius.com/cached-tokens)

- [Long context calls](long-context.jsonl)
- [Bounded runaway loop calls](runaway-loop.jsonl)
- [Multi-agent burst calls](multi-agent-burst.jsonl)

## Vision check

Super VL received the [synthetic image](vision-fixture.png) as image input and answered **bottom right**. The expected quadrant was **bottom right**. Result **pass**, measured fee **US$0.00009990**. [Vision call](vision.jsonl)
