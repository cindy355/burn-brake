# Burn Brake offline evidence

**Cost basis · Estimate (mock data) / 估算（假資料）**. All spending, savings percentages and projections below use synthetic token counts and fixture rates. Quality scores use synthetic answers. The timestamps are the recording’s simulated UTC clock, starting at `2026-12-23T02:00:00.000Z`.

## Closed loop

| Simulated time (UTC) | Stage | Evidence |
| --- | --- | --- |
| `2026-12-23T02:03:00.000Z` | Spending spike detected | Recent average US$0.00149/min projects US$0.30258 at month end, crossing the warning level of US$0.16000. |
| `2026-12-23T02:03:01.000Z` | Plain-language warning issued | At this speed, your monthly budget would run out in 47 minutes. Burn Brake will switch to Nano to slow spending. |
| `2026-12-23T02:04:00.000Z` | Automatic downgrade | The next workload batch moved from Nemotron 3 Ultra to Nemotron 3 Nano. |
| `2026-12-23T02:04:01.000Z` | Cost curve fell | Workload cost per minute fell from US$0.00390 to US$0.00025 between the previous batch and the first Nano batch. |
| `2026-12-23T02:05:00.000Z` | Quality compared | Ultra 100%, Nano 90%, gap 10 points. Nano retained. |
| `2026-12-23T02:08:00.000Z` | Cost settled | Same workload at Ultra rates US$0.02444 → routed costs with both quality checks US$0.00666. Savings US$0.01777 (72.7%). |

## Workload cost per simulated minute · Estimate (mock data) / 估算（假資料）

| Minute | Routed model | Routed workload | Same workload at Ultra rates |
| ---: | --- | ---: | ---: |
| 1 | Ultra | US$0.00025 | US$0.00025 |
| 2 | Ultra | US$0.00029 | US$0.00029 |
| 3 | Ultra | US$0.00028 | US$0.00028 |
| 4 | Ultra | US$0.00390 | US$0.00390 |
| 5 | Nano | US$0.00025 | US$0.00394 |
| 6 | Nano | US$0.00024 | US$0.00377 |
| 7 | Nano | US$0.00025 | US$0.00390 |
| 8 | Nano | US$0.00027 | US$0.00418 |
| 9 | Nano | US$0.00025 | US$0.00394 |

## Quality gate · Fixture answers

Nano must score at least 80% and finish within 10 percentage points of Ultra. The app’s **Quality gate** panel lets you open each question and compare both answers with the answer key.

| Task | Expected | Ultra | Nano |
| --- | --- | --- | --- |
| Reconcile invoice adjustments | 52.44 | Pass | Pass |
| Convert a cross-day deadline | 2027-03-12 15:40 | Pass | Pass |
| Apply authorization exceptions | cancel \| hold \| approve | Pass | Pass |
| Schedule dependent jobs | 12 | Pass | Pass |
| Reconcile retried transactions | 33 | Pass | Pass |
| Apply a tiered quota | 660 | Pass | Pass |
| Count events at window boundaries | 2 | Pass | Pass |
| Select compatible releases | 2.10.0 \| 3.1.12 | Pass | Fail |
| Rebalance inventory | A \| 15 | Pass | Pass |
| Allocate shipments across priority queues | 7 \| 5 \| 6 | Pass | Pass |

## Monthly cost · Estimate (mock data) / 估算（假資料）

5 modeled runs/day × 31 days = 155 runs. At the modeled routed cost, including both quality checks, this is **US$1.03**. The mock recording plays entirely in the browser.
