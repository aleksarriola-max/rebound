# REBOUND

**The first system that learns how your skin heals.**
Your clinic does the procedure. REBOUND gives you the recovery.

Prototype for L'Oréal Brandstorm 2027 (AI-powered skin health and beauty). Mobile-first React app with seeded demo personas. No sign-up, no backend needed to run it.

> Everything numeric in this repo is a **seeded demo value**. The expected curves, bands and what-if effects are illustrative arithmetic, not clinical references and not validated. The app says so on screen.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173 (also reachable on your phone via the printed network URL)
npm test         # rule engine and screen smoke tests
npm run build    # production build in dist/
```

Node 18 or newer.

## What is in it

| Screen | What it shows |
|---|---|
| Start | Clinic QR (Maya), product-box QR (Jordan), 90-second onboarding, pharmacist counter |
| Today | Healing Twin: my curve vs the expected curve and usual band, plain-language gap, routine, paused list, UV, visual trend |
| What if | Product or activity trade-off against my curve and event date. Rules decide, text explains |
| Shelf | Use / Pause until day X / Ask clinician with the reason, plus interaction checks |
| Check-in | Text check-in (voice later), ratings, guided photo preview, red-flag screen, clinic summary |
| More | Timeline (14/30/90), Passport share with privacy controls, Learn cards, Clinic triage, Pharmacist counter |

Use the **Demo day** slider (days 1 to 14). Maya on day 4 shows the trend-reversal card.

## The trust model (enforced in code)

1. **Clinician instructions** win. They are extracted from pasted text and confirmed by the user (`parseClinic`).
2. **Deterministic rules** decide anything safety-adjacent: phase by day, pause windows per ingredient class, UV, red flags (`src/engine.js`, tested in `src/engine.test.js`).
3. **Explanation** only words the result of 1 and 2 in the person's own dates. It cannot change a verdict.

No diagnosis, no severity grading, no condition names. Banned words in UI copy: diagnose, detect infection, grade severity, treat, cure. A trend that reverses produces "send this summary to your clinic today", nothing more.

## Structure

```
src/data.js        seeded personas, shelf catalogue, rules inputs, education cards
src/engine.js      buildCtx(state): curves, lag, projections, statuses, what-if, text
src/components/    Chart (SVG)
src/views/         one file per screen
src/App.jsx        state (persisted to localStorage), navigation, handlers
supabase/schema.sql  planned data model with row-level security (not wired in yet)
```

## Honest limits and next steps

- Explanations are templated from rule output. An LLM layer should only extract fields from clinician text and product labels (user confirms), rewrite approved education, and summarise the diary. Never advise.
- Voice check-in and photo trend analysis are not implemented. Design target: photo comparison on-device so face photos do not leave the phone.
- The passport code is a demo drawing, not a scannable QR.
- Clinic triage list is seeded. Next: Supabase auth (magic link), real passports and shares, protocol editor.
- Validate before quoting anything: 8 to 12 recent-procedure interviews, clinic and pharmacist input, a clinician review of every protocol card.


## Real AI and voice (added)

- `functions/api/extract.js` is a Cloudflare Pages Function. It sends check-in text or clinician instructions to Workers AI (`@cf/meta/llama-3.1-8b-instruct`) through the `AI` binding in `wrangler.toml`, then keeps only known fields and values. The AI reads; the person confirms each item; rules decide.
- If the AI is not reachable (local `npm run dev`, offline, error), the app falls back to the on-device rules and says so.
- Voice check-in uses the browser's speech recognition (Chrome, Edge, Safari). Other browsers show a typed box.
- Local test of the function: `npx wrangler pages dev dist` after `npm run build` (needs a Cloudflare login for Workers AI).
