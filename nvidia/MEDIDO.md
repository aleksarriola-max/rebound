# What we measured
**In one line:** in NVIDIA FLARE, going from 6 to 96 clinics cut the error for lighter skin from 0.4 to 0.1 days and raised it for the deepest skin from 0.6 to 5.0 days, at round 20, on invented people. Predictions written first: [PREDICTIONS.md](PREDICTIONS.md).

## 1. What happens to the skin few clinics see?
The same 36 people with Fitzpatrick VI always sit in the same 3 clinics. Other clinics join. Mean of 200 invented worlds, 20 rounds, days between the learned and the true settling time.

| Clinics | I–III, usual average | VI, usual average | VI, counted by its own people |
| --- | --- | --- | --- |
| 6 | 0.38 | 0.62 | 0.63 |
| 12 | 0.27 | 0.70 | 0.60 |
| 24 | 0.20 | 1.82 | 0.58 |
| 48 | 0.14 | 3.55 | 0.56 |
| 96 | 0.10 | 4.98 | 0.56 |

A clinic alone is 5.5 days off for VI, so at 96 clinics the shared model has almost lost what it could learn.

**Why:** FedAvg weighs every number by a clinic's whole size. A clinic that never saw VI still votes "no change" on it. `by_people.py` weighs each skin type by the people of that type.

**It is slow, not stuck.** At 96 clinics (20 worlds): 50 rounds 3.1 days, 100 rounds 1.5, 200 rounds 0.6. The danger is stopping early: the average already looks finished at round 20.

**FLARE's `PercentilePrivacy` at its defaults** (12 clinics): VI goes from 0.70 to 2.84 days, I–III from 0.27 to 0.35.

### Real FLARE jobs (16)
FLARE 2.9.2, CPU simulator, one process per clinic. Above 24 clinics we used `mirror.py`, the same arithmetic without FLARE; on these 16 jobs the largest difference between both is 9e-16 days.

| Way | Clinics | Clinics with VI | World | I–III | VI | Seconds |
| --- | --- | --- | --- | --- | --- | --- |
| plain | 12 | 1 | 1 | 0.16 | 1.21 | 62.5 |
| plain | 12 | 1 | 2 | 0.18 | 1.43 | 62.1 |
| plain | 12 | 1 | 3 | 0.18 | 0.45 | 63.1 |
| people | 12 | 1 | 1 | 0.16 | 0.33 | 63.2 |
| people | 12 | 1 | 2 | 0.18 | 0.70 | 62.2 |
| people | 12 | 1 | 3 | 0.19 | 0.32 | 63.2 |
| plain | 12 | 12 | 1 | 0.22 | 0.49 | 63.7 |
| plain | 6 | 3 | 1 | 0.49 | 0.60 | 61.7 |
| people | 6 | 3 | 1 | 0.49 | 0.63 | 62.2 |
| plain | 12 | 3 | 1 | 0.28 | 0.28 | 63.1 |
| people | 12 | 3 | 1 | 0.30 | 0.58 | 62.6 |
| plain | 24 | 3 | 1 | 0.24 | 1.54 | 67.8 |
| people | 24 | 3 | 1 | 0.28 | 0.57 | 69.4 |
| plain | 24 | 3 | 2 | 0.09 | 1.88 | 71.0 |
| people | 24 | 3 | 2 | 0.09 | 0.09 | 67.8 |
| filter | 12 | 3 | 1 | 0.29 | 3.09 | 63.8 |

Repeat: `pip install nvflare==2.9.2`, `python nvidia/run.py plain 3 1 24`, `cd nvidia && python mirror.py`.

## 2. Is a second AI reader worth it?
60 invented aftercare sheets, ten kinds of trap (`sheets.mjs`), one run.

| Reader | Exact | A date too early | Middle time |
| --- | --- | --- | --- |
| Llama 3.3 70B | 42 | 18 | 0.5 s |
| gpt-oss-120b | 43 | 17 | 2.2 s |
| Llama 4 Scout | 32 | 16 | 5.6 s |
| Llama, then our check on the text | 48 | **0** | 0.5 s |

17 of Llama's 18 early dates were the same mistake in gpt-oss: ranges, two cases, and "when it stops flaking, about day 14". So we did not ship a second reader. The check left 12 good readings blank for the clinic. Without any AI the rules on the device first let 6 early dates through ("35 days after the retinol"); fixed the same day, so this set can no longer judge them.

## Predictions that were wrong
- 2: with VI in one of 12 clinics I expected more than 2 days off. It was 1.0. The number of other clinics matters more.
- 7: I expected the second reader to disagree in 4 of 5 early dates. It agreed in 17 of 18.

## What this does NOT show
- Nothing about real skin: people, effects and noise are invented, and the model has seven numbers.
- That FLARE is wrong. It does what FedAvg says; the effect is known in federated learning. Ours is the measurement in this case.
- That our way is private: a clinic also sends how many people of each type it saw.
- Three clinics with VI is our choice, not a statistic.
- NVIDIA Nemotron was not tested: it left Cloudflare Workers AI on Nov 20, 2026.
