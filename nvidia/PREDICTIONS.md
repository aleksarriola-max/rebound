# Written before the first run (Dec 23, 2026)
**Question for NVIDIA FLARE:** when 12 clinics learn together and few of them see the deepest skin (Fitzpatrick VI), does the shared model learn that skin, or average it away?
All people are invented. The same 36 people with type VI (of about 700) are spread over 12, 6, 3 or 1 clinics. Only the spread changes.

I think:
1. With VI spread over all 12 clinics, plain FedAvg will be under 1 day off for VI.
2. With VI in 1 clinic, plain FedAvg will be more than 2 days off for VI, while I–III stays under 1 day.
3. FLARE's `PercentilePrivacy` filter at its default settings will make VI worse than I–III.
4. Counting each skin type by its own people, in a FLARE custom aggregator, will at least halve the VI error when VI is in 1 clinic.

Breaks if: 2 is false (then there is no problem to solve), or 4 is false (then our fix is not one).
Measured: days between the learned and the true average settling time, per skin type. 3 worlds per point, 20 rounds, CPU, FLARE simulator. No money spent.

# Second question, for NVIDIA Nemotron 3 Super (written before the first run)
**Can a second, independent reader catch the dates the first one gets wrong on an aftercare sheet?** Same prompt, same 60 invented sheets in ten kinds of trap (`nvidia/sheets.mjs`). Llama 3.3 70B reads first; Nemotron reads with reasoning off, then with low reasoning.

I think:
5. Nemotron without reasoning will read about as many sheets exactly as Llama (within 6 of 60).
6. Low reasoning will read more sheets exactly than reasoning off, and take more than twice as long.
7. When a reader gives a date EARLIER than the sheet, the other one will disagree in at least 4 of 5 cases.

Breaks if: both give the same early date often. Then two readers are theatre, and we should not ship them.

**Changed before any sheet was read:** Nemotron 3 Super was retired from Cloudflare Workers AI on Nov 20, 2026 and has no successor there. We found out by calling it, not from its page. The second reader is therefore not from NVIDIA. Prediction 5 now applies to whichever live model is chosen (gpt-oss-120b or Mistral Small 3.1), prediction 6 is dropped, prediction 7 stands.

# Third question, written after 7 runs of the first and before any run of this one
**What happens to the deepest skin as more clinics join that never see it?** The same 36 people with type VI stay in the same 3 clinics; the total grows from 6 to 96. Our own site says deep skin "gains the most when clinics join". This tests that sentence.

8. Plain FedAvg: the VI error at 96 clinics is at least double the error at 6.
9. Counting each skin type by its own people: the VI error stays within 0.3 days from 6 to 96 clinics.
10. The two agree at 6 clinics to within 0.5 days, so nobody would notice the problem in a small pilot.
FLARE jobs up to 24 clinics (this machine's limit); above that, the same arithmetic without FLARE, after checking both give the same number.
