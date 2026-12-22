# REBOUND next level: Understood, Guardrails, Sourced rules, Spanish check-ins

Date: 2026-12-22 · Approved in chat by the team ("si me parece").

## Intent

Win L'Oréal Brandstorm 2027 with something no other team shows, and make it credible in health care.
REBOUND already reads check-ins with AI and lets rules decide. What it does not prove yet:
that the person understood their clinic's instructions, where each rule comes from, and that the AI
cannot say something dangerous. This work adds that proof, borrowing patterns the team already built
in Vuelta (teach-back, guardrails in code, a published exam, listening repair), Perfume Passport
(every fact with a source, date and status) and FARO (the model reads, code decides).

## Goals

1. **Understood (day 0 teach-back).** After onboarding (and from the desktop demo panel), REBOUND asks
   4 scenario questions built from the person's confirmed clinician instructions. The person answers by
   voice or by tapping. Plain code checks each answer against the rules. A miss brings a second, different
   explanation from an illustrated presenter speaking with the browser's voice, then a new question.
   Two misses on the same instruction mark the person "needs a call" on the clinic board.
   Understanding is measured per instruction, never the skin.
2. **Guardrails with a public exam.** Every sentence the AI layer can show (check-in read-back, explanations,
   clinic summary) passes coded guards before display: no lost "not", dates must match the rule, no banned
   wording, no product or medicine the shelf/sheet does not contain, no false comfort, no softened urgency,
   no instructions aimed at the AI. A Proof page lists the guards and shows real results of an exam set of
   about 50 tricky inputs (Spanglish, dangerous, ambiguous), computed by the same code in CI.
3. **Sourced rules.** Every rule carries source, date and status: "clinician-confirmed" (from the person's
   confirmed instructions) or "demo rule, awaiting dermatology review". Shown on Shelf, What-if and a
   Rules page.
4. **Spanish and Spanglish check-ins.** Check-in text and teach-back answers accept Spanish, English and
   mixtures, with Vuelta-style repair of glued words and common mis-hearings before reading.

## Non-goals

- No paid services (no Hedra avatars; illustrated presenter + browser speech instead).
- No full Spanish UI translation (input understanding only).
- No new backend; stays on Cloudflare Pages + the existing Workers AI function.

## Anti-goals (failure even if it works)

- Any guard that can be bypassed by the AI or by a page; any number in the exam that is not computed.
- Teach-back that grades the skin, names a condition, or feels like a test the person can fail publicly.
- A rule shown as clinical fact when it is a demo rule.

## Constraints

- Trust model unchanged: clinician > rules > explanation. Banned-word test keeps passing.
- Everything labelled demo where seeded. Works offline-ish (AI falls back to rules).
- Reduced-motion and keyboard access for the new screens; dark mode support.

## Approaches considered

- **A. Port Vuelta wholesale (Convex backend, crew of agents).** Strongest story, but a new backend and
  paid avatars; too heavy and off-stack.
- **B. Port the patterns into REBOUND's existing React + Cloudflare stack (chosen).** Reuse Vuelta's guard
  ideas and listening repair as plain TS modules, keep the browser voice, publish the exam from CI.
- **C. Copy only the UI (a teach-back screen without coded guards).** Fast, but loses the credibility that
  is the point.

## Decided how (builder's calls, stated to the team)

- New modules: `src/teach.js` (questions from rules, answer checking), `src/guards.js` (guards),
  `src/listen.js` (repair), `src/rules.js` (registry with source/date/status), `eval/cases.js` + test that
  writes `public/exam.json`.
- New screens: Understood (teach-back with presenter), Proof (guards + exam), Rules (registry).
- Clinic board shows "understood x/4" and "needs a call" from teach-back.

## Left to the builder

Exact question wording, presenter illustration, exam case list, visual layout within the design system.
