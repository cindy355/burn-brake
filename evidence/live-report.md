# Burn Brake live Token Factory test

**Measured / 實測 · 2026-12-25 07:48:12–07:48:47 UTC**

Burn Brake made 26 requests to the official Token Factory API using free credits. The 20 quality checks used the same ten questions for both models. The recorded models were Nemotron 3.5 Super VL and Nemotron 3.5 Lightning, the published Serverless replacements for Ultra and Nano. [Nebius deprecation notice](https://docs.tokenfactory.nebius.com/model-deprecations-december-2026)

The six-stage loop completed and the quality gate correctly restored Super VL. The matching long-context request cost 77.6% less after the downgrade. Including both models’ quality checks, total spending for this test exceeded the estimated all-Super VL workload cost by US$0.00455994.

## Billing and cost

| Item | Amount or status |
| --- | --- |
| Initial free credit | US$25.00, recorded as an AI Builder Program adjustment |
| Personal payment | US$0. No card attached during activation or testing. |
| Hard cap for this run | US$1.00. Conservative preflight reservation US$0.02704728 across all 26 calls. |
| Recomputed cost from actual API token counts | US$0.00630624, including US$0.00518274 for quality and US$0.00112350 for workload |
| Workload repriced at Super VL rates | US$0.00174630, counterfactual estimate based on observed tokens |
| Balance after Nebius posted the consumption | **US$24.99**. The console shows the charge as US$0.01 at two decimal places. |
| Balance computed without currency rounding | US$24.99369376, based on the API token-cost calculation |
| Expiry | Nebius’ 90-day rule and the Dec 22 issue email imply Mar 22, 2027. The account did not expose an exact expiry timestamp. |

[Pre-test balance](balance-before.png) · [Posted consumption and final balance](balance-after.png) · [Nebius Builder Program terms §C.2](https://nebius.com/builders-terms-and-conditions)

Costs use the returned counts for uncached input, cached input and output, multiplied by the corresponding official rate. [Official model catalog](https://tokenfactory.nebius.com/api/public/models_info) · [Nebius cached-token billing](https://docs.tokenfactory.nebius.com/cached-tokens)

| Model ID | Calls | Input tokens | Cached input | Output tokens | USD/M input · cached · output | Recomputed USD |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| `nvidia/Nemotron-3.5-Super-VL` | 15 | 3,424 | 0 | 3,552 | 0.30 · 0.06 · 0.90 | 0.00422400 |
| `nvidia/Nemotron-3_5-Lightning` | 11 | 3,232 | 0 | 7,868 | 0.06 · 0.03 · 0.24 | 0.00208224 |
| Total | 26 | 6,656 | 0 | 11,420 | | **0.00630624** |

## Quality cost in practice

The ten paired checks consumed US$0.00518274, about 82% of the short run. On longer workloads, the fixed comparison cost can be spread over more eligible requests if quality and route savings hold. A production policy can run the full gate after a model or prompt change, keep high-risk requests on the premium route, and compare a small, risk-stratified sample of routine requests. A failed sample restores the premium route. These controls were not part of this recorded benchmark.

## Closed loop

| Time (UTC) | Event | Observed result |
| --- | --- | --- |
| 07:48:16.256 | Anomaly detected | The request cost US$0.00073860, about 13.5× the three warm-up requests’ mean of US$0.00005490. |
| 07:48:16.261 | Warning issued | The workload crossed the 3× cost threshold and the rule scheduled a downgrade. |
| 07:48:16.267 | Automatic downgrade | The identical long-context request was sent to Lightning. |
| 07:48:17.211 | Workload cost fell | US$0.00073860 → US$0.00016530. |
| 07:48:46.591 | Quality checked | Super VL 10/10 (100%), Lightning 8/10 (80%), a 20 percentage point gap. The gate requires at least 80% and a gap of at most 10 points. |
| 07:48:46.592 | Rollback | The next workload was routed back to Super VL. |
| 07:48:47.132 | Settlement | Recomputed total US$0.00630624. |

The two unsuccessful Lightning outputs reached the 1,024-token completion cap and did not return a standalone answer in the required format. The test scored those original responses against the fixed answer key.

[Dated request and response log](live-requests.jsonl) · [Replay data with the ten answers per model and scoring](../live-demo.json) · [Earlier mock evidence / 估算（假資料）](closed-loop.md)
