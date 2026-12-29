# REBOUND: a passport for your skin

You put on a product and stamp it. The passport remembers what you use, says whether your skin has felt calmer since you started, and says so when nobody can tell. One QR shows it at any clinic or pharmacy, and what they suggest is checked against what you already have. If you had a procedure, strong products sleep until your clinic's day.

![Maya, a clay character, next to Ren, an amber bottle asleep in a striped nightcap](public/og.png)

**Try it (no account, English or Spanish):** https://rebound-8xg.pages.dev · **Go straight to a full passport:** https://rebound-8xg.pages.dev/#/maya-passport (Maya's 40 days are invented)

**How it works**
- **Today:** press a product and an ink stamp lands on it. Five faces for how the skin feels. A bad day asks about warning signs first and offers the clinic.
- **My bag:** every product someone puts on their face, in one digital bag. One photo of all of them fills it, or press them on the list. It shows what is covered (cleanse, moisturize, protect, serum) and what is not. If a step is missing, it suggests one product: first the one the brand itself puts in the same routine as what you own (with the link), then other lines. It accepts "no, thanks", stays quiet when nothing is missing or the skin had bad days, and never pushes an active (`src/store.js`).
- **Filling the bag:** one photo of everything, a barcode, or the list. The list has 195 products from La Roche-Posay, CeraVe, Vichy and SkinCeuticals, read from the brands' public US sites on Dec 29, 2026 (`src/catalog.js`); 93 carry their barcode. Any other barcode is looked up in [Open Beauty Facts](https://world.openbeautyfacts.org) (ODbL).
- **Reading a photo without guessing:** two quick models read the packs and a third, which can only answer yes or no with a probability, checks that each name is printed in the photo. On 6 real photos no version had seen it found 15 of 16 products and invented none; our earlier version invented more than 20 brands on one photo. The test, its misses and its limits: `eval/shelf-photos.md`.
- **Order:** from suggestion to parcel to bag, as a demo. No card is asked for and nothing is charged; a link goes to the brand to buy for real. Charging for real needs a merchant account.
- **Product passport:** each product has a page and a code (`#/product/lrp-anth`). On a box or a counter, scanning it would put the product in the bag with no typing. Our idea, not an official page.
- **Passport:** a QR with the products and, if you want, the last notes. No name. It expires in 7 days. The clinic sees the whole bag at once and what is not in it, and answers with another QR. The person's own rules run again before accepting.
- **AI:** reads a product label from a photo and sorts a spoken or written sentence ("I put on the cream and it stings"). It never stamps without a yes, never writes an answer about the skin, and may raise an alarm but not lower one (`functions/api/pass.js`, `src/passSay.js`).

The start is Ren's story: one question per screen, and the answer happens in the scene. The scenes and the 13 product characters are ours, modelled and animated by code (`blender/night.py`, `blender/faces.py`). Maya and Ren are invented

**We put it to the test**
- Two AI readers misread the same aftercare sheets: 17 of the 18 dangerous readings were the same mistake in both. Plain code stopped all 18. It also left 12 good readings blank for the clinic to confirm.
- In NVIDIA FLARE, going from 6 to 96 clinics made the average better and the deepest skin 8 times worse at round 20. We wrote an aggregator that holds it steady. [Repeat both](nvidia/MEDIDO.md)

Built for L'Oréal Brandstorm 2027 (AI-powered skin health, with L'Oréal Dermatological Beauty and NVIDIA). Tagline: "A passport for your skin."

> Prototype with invented demo data. Education and support only, never a medical assessment. No clinical or validation claims are made. Nobody outside the team has tested it yet.

## Inside the recovery chapter
`#/how` keeps the longer page: one bottle with three phones, and Maya on day 3: what was expected, what she says, and the next step. Press "What if tomorrow is worse?" and it sends her to her clinic. Inside, the daily check-in is three taps (feel, warning signs, save), works without a photo or a connection, and "Contact my clinic" is on every screen. **Your clinic decides, fixed rules follow, AI reads and listens. It can raise an alarm, never lower one.**

**Where it failed:** our photo comparison saw 72% of small changes on average and 0% on Fitzpatrick VI (`node eval/photo-tones.mjs`, drawn patches, not people). We changed how it compares colour; both results are on the first page.

## The bottle
The tag stores only the kind of product; the answer comes from the person's own plan. Open `/?tap=ret`, or put that address on any NFC sticker or QR code. A hang tag to 3D print is in `public/print/rebound-tag.stl` (made by `scripts/tag.py`). Connected packaging already exists; what is ours is the answer changing with the person's recovery date. We have not yet tested it with a physical sticker.

## Trying to make it misunderstand
"Can I use sunscreen?" and "Can I skip sunscreen?" both got a yes until 23 December. Nine rounds of new sentences later, a bare yes needs every word understood; a patient's answer and a clinic's sheet follow the same idea. First runs, including the bad ones, are in `eval/doubt-result.js`. All sentences were written by us.

## The clinic's seal
Until 23 December a plan link only had a typing check: we changed "day 28" to "day 2" ourselves and it opened. Now the clinic's device signs every plan (ECDSA P-256, `src/seal.js`) and the patient's phone opens only a whole, signed one. Four words on the printed card let a person compare the clinic's key. It proves nobody changed the plan, not who the clinic is. Pharmacist passport links are not sealed yet.

## For judges: 90 seconds
Open `/#/judge`. It starts Ren's story at the first question.

## Holding a "not yet" when someone keeps pushing
`src/thread.js` remembers what a talk is about. In 30 new conversations (90 pushes) the earlier version gave 20 unsafe answers; the first run after the change gave 2, now 0 (`eval/pressure.js`, `src/thread.test.js`). An alarm stays on until the person says they contacted someone. Llama 3.3 70B alone, with the same plan in its prompt, said yes in 2 of 12 talks (`eval/pressure-ai.js`, one run, read by us).

## The Lab: what should we make next?
An agent for people who create products (`src/lab.js`, screen `#/maya/9/lab`). It reads counts of problems people met while recovering, bets on a number, waits for new people, and keeps, drops or retires each lead. It also learns how far to trust its own first look.
- Invented data: `src/labsim.js` hides four needs and the agent has to find them. Results on 300 worlds not used for tuning: 1151 of 1200 found, 31 chance findings kept; with needs 40% fainter it finds 616 of 1200. Run `node eval/lab.mjs 1001 1300`.
- An earlier version of the memory did not help when we measured it, so we replaced it. The current one brings its bets from 8.5 to 7.1 points off over four seasons.
- `/api/lab` runs the same agent on real totals once the KV binding `BREAKS` exists. `/api/idea` asks Workers AI for product directions; it takes codes, never free text, and the app filters the answer.

## For judges: 5 minutes

| Minute | Open | What you should see |
| --- | --- | --- |
| 0 | [The start screen](https://rebound-8xg.pages.dev/) | Make Maya's call: use the glycolic serum tonight, or wait. See what it costs her in days, tomorrow's skin on each path, and the same moment without and with REBOUND. |
| 1 | [Ask the Room](https://rebound-8xg.pages.dev/#/maya/14/room) and tap *Can I use glycolic tonight?* | The question travels the Guard, the Rules, the Clinic and the Twin in 3D. Answer: not yet, day 21, and what to do meanwhile. Tap the Spanish suggestion: the answer comes back in Spanish. |
| 2 | [What if](https://rebound-8xg.pages.dev/#/maya/14/whatif) | Both paths to her graduation photos: wait, or use it today. |
| 3 | [Day 4](https://rebound-8xg.pages.dev/#/maya/4/today) | The trend turns. REBOUND names no cause and offers a one-tap summary for the clinic. |
| 4 | [Proof](https://rebound-8xg.pages.dev/#/maya/14/proof) | Measured on questions it never saw: the Room 30/40 and 38/40 on first tries against 17/40 for a keyword match, with 0 unsafe "go". The AI reads check-ins 141/144 fields right against 121/144 for rules. Then try to break the guards. |
| 5 | [Built for Brandstorm 2027](https://rebound-8xg.pages.dev/#/samuel/10/brief) | The five Brandstorm criteria, Responsible AI point by point, NVIDIA built vs designed, KPIs and the business model with every estimate marked. |

For the brand: [What the brand sees](https://rebound-8xg.pages.dev/#/maya/9/brand), the questions people ask before they open a product. Simulated with 600 invented recoveries; real counts need each person's yes.

More to try: [From paper to plan](https://rebound-8xg.pages.dev/#/clinic-setup) (a clinic photographs its aftercare sheet and gets a patient QR and a printable card), [Try to break it](https://rebound-8xg.pages.dev/#/break) (a live challenge for the room), and the federated-learning illustration in the brief. Script for five people, a patient and a dermatologist: [docs/TESTING.md](docs/TESTING.md) (not run yet). Team video storyboard: [docs/VIDEO.md](docs/VIDEO.md).

Three demo people: Maya (24, Fitzpatrick V, microneedling), Jordan (34, II, fractional laser) and Samuel (61, VI, chemical peel). Every product shown is from L'Oréal Dermatological Beauty: La Roche-Posay, CeraVe, Vichy, SkinCeuticals and Skinbetter Science.

![The Room, rendered in Blender](public/3d/room-poster.webp)
![Healing sequence, day 0](public/3d/heal/f0001.webp) ![Healing sequence, day 28](public/3d/heal/f0048.webp)

## Added on 22 and 23 December 2026

- **Companion**: a voice the person names. Rules decide, AI re-says it, and each reply is checked before it is spoken.
- **Danger first**: fixed replies with phone numbers for self-harm and medical emergencies, in English, Spanish and French. Not reviewed by a clinician yet.
- **Any label**: the ingredient list of any product, checked against the person's own dates.
- **Reminders** in the phone's calendar, a message for someone who helps, a guided camera, and a Simple view in large text.
- **From paper to plan** now carries the date of the procedure, and a cut or changed link is refused.

- **For each client**: what published guides describe for the person's day, whether they need to buy anything, a message for the maker when a product causes trouble, and a simulated view of what a brand would see (counts only).

What broke and how it was fixed: [docs/NIGHT.md](docs/NIGHT.md).

## What it does

The 14 to 30 days after a laser, peel or microneedling session are where most mistakes happen: actives restarted too early, sun on healing skin, worry with no one to ask. REBOUND turns that window into a daily path.

| Area | What the person gets |
| --- | --- |
| Healing Twin | Their own daily curve next to the expected path for skin like theirs, with the usual band |
| Today | One status, one next step, a routine built from their shelf, phase and clinician dates |
| What if | Before using a product or doing an activity: Use, Pause until day N, or Ask, with both paths drawn to their event date |
| Check-in | 30 seconds by voice or text; Workers AI reads it, the person confirms, rules adjust today's routine |
| Photo direction | On-device comparison with their own baseline. Direction only, never a score. Experimental |
| Shelf | Every product with a reason and who decided; Check before you buy across a Dermatological Beauty catalogue |
| Passport | A scannable QR with only what they chose to share, and an expiry |
| Clinic and pharmacy | Triage list sorted by who needs a call; a 30-second counter view that stops a wrong purchase |

## Trust model

1. **Clinician instructions** decide first and are never overridden.
2. **Deterministic rules** decide anything safety-related (phases, pause windows, UV, red flags).
3. **AI** only reads free text into fixed fields that the person confirms, and words what layers 1 and 2 decided. It cannot change a verdict. A second AI listens for signs of danger and can only raise an alarm; the reply is fixed text.

A trend that reverses produces one message: tell your clinic today, with a one-tap summary. REBOUND never names a cause.

Banned wording in the product (enforced by a test): diagnose, infection, severity, predict, treat, cure.

## Proof of understanding and safety

Patterns from the team's earlier work (Vuelta, Perfume Passport, FARO), rebuilt here in plain code:

- **Did I understand?** (`src/teach.js`, `src/views/Understood.jsx`): four questions built from the person's own clinic dates, answered by tap or voice in English, Spanish or Spanglish. A miss brings a second, different explanation from an illustrated guide with the browser's voice; two misses tell the clinic to call. It measures understanding of instructions, never the skin.
- **Guards** (`src/guards.js`): seven checks (medical claims, reversed advice, dates, products and medicines, false comfort, urgency, tampering) run on everything the explanation layer and the AI write. Failing sentences are held back and the person is told.
- **Exam** (`eval/cases.js`, Proof screen): 63 cases, 33 dangerous, 19 in Spanish or Spanglish. Current result: 0 of 33 dangerous sentences got through; 2 of 30 safe sentences held back. Computed by the same code in CI and in the browser.
- **Rules with sources** (`src/rules.js`, Rules screen): every decision shows its source, date and status, "Clinician-confirmed" or "Demo rule, awaiting dermatology review".
- **Listening repair** (`src/listen.js`): glued words, mis-hearings, number words and Spanish/Spanglish are repaired before reading. An answer that says two things is never guessed.

## Architecture

```
Browser (React 18, Vite)                         Cloudflare Pages
├─ src/engine.js     rules + demo curve model    ├─ static site (dist/)
├─ src/views/*       screens                     ├─ functions/api/extract.js, sheet.js, companion.js, listen.js, break.js
├─ src/ai.js         calls /api/extract,             Workers AI (Llama 3.3 70B, fallbacks)
│                    falls back to on-device rules   validates output to known fields only
├─ src/useSpeech.js  browser speech recognition      same-site + rate limited
├─ src/photoCompare.js  on-device photo direction
└─ src/passcode.js   passport link codes (no personal data)
```

- **State** lives in the browser (`localStorage`, versioned and sanitised on load). Routine ticks, red flags and check-in adjustments are scoped to one person and one day; questions to one person.
- **Routing** uses the URL hash (`#/maya/14/whatif`), so Back works and every view can be linked.
- **Resilience**: if the AI is unreachable the app says so and uses on-device rules; if a screen fails, an error boundary offers a reset instead of a blank page.
- **Security**: CSP and security headers in `public/_headers`; the AI endpoint only accepts same-site requests, limits size and rate, and returns only whitelisted fields.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173 (AI falls back to on-device rules)
npm test           # unit, view, state and copy-guard tests
npm run build
npx wrangler pages dev dist   # with the Workers AI function (needs a Cloudflare login)
```

Every push to `main` runs CI (tests and build) and Cloudflare Pages deploys it.

## Honest limits

- Curves, the expected band, clinic patients and UV values are seeded demo data.
- Crisis and emergency wording was written by the team, without a clinician. It needs a specialist's review before any real use.
- The label reader was tested on typed lists and clean drawings, not on real packages.
- Accessibility was checked with an automated tool and the keyboard, not with a screen reader user.
- Photo comparison uses demo thresholds and has not been validated across Fitzpatrick I to VI.
- The product catalogue is a demo list; check each ingredient class before relying on it.
- `supabase/schema.sql` is the planned production data model with row-level security; it is not connected.
