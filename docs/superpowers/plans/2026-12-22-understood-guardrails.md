# Understood, Guardrails, Sourced Rules, Spanish Check-ins Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Prove understanding (teach-back), safety (coded guards + live exam) and provenance (sourced rules) inside the existing REBOUND web app, and accept Spanish/Spanglish input.

**Architecture:** Pure JS modules (`listen`, `rules`, `teach`, `guards`) with no React, tested with Vitest; three new screens (Understood, Proof, Rules) wired into the existing hash router and scoped state (`applyPatch`/`viewOf` in `src/App.jsx`). The exam runs the same guard code in the browser and in CI.

**Tech Stack:** React 18, Vite 5, Vitest 2, Cloudflare Pages (+ existing `functions/api/extract.js`), browser SpeechRecognition / speechSynthesis.

**Spec:** `docs/superpowers/specs/2026-12-22-understood-guardrails-design.md`

## Global Constraints

- Trust order unchanged: clinician > rules > explanation. Teach-back never grades skin or names a condition.
- `src/content.test.js` (banned wording: diagnose, infection, severity, predict, treat, cure) must keep passing for all new files.
- No paid services. Presenter = SVG illustration + `speechSynthesis`; silent when unavailable.
- Every seeded/demo value labelled demo; demo rules shown with status "Demo rule, awaiting dermatology review".
- New screens: keyboard operable, reduced-motion safe, dark-mode tokens (`var(--card)`, `var(--ink)`, …).

## Review Focus

1. Voice answer with negation flipped by mis-hearing ("I will use it" vs "I won't") → must never be accepted as correct; ambiguous → ask to confirm. (Task 3 test `negation_is_never_guessed`)
2. Answer in Spanish or Spanglish ("no hasta el día 21", "wait hasta day 21") → judged same as English. (Task 3 test `spanish_and_spanglish`)
3. Custom persona with clinician overrides (ret 28) → questions and correct answers use 28, not the base persona. (Task 3 test `custom_overrides_drive_answers`)
4. AI text containing an instruction aimed at the model or a link → blocked. (Task 4 test `tampering_blocked`)
5. Switching person/day mid teach-back → progress stays with the person it belongs to. (Task 6 test `teach_scoped_to_person`)

---

### Task 1: Listening repair (`src/listen.js`)

**Files:** Create `src/listen.js`, Test `src/listen.test.js`; Modify `src/ai.js` (`readCheckin` sends `repair(text)`; rules fallback reads `repair(text)`) so Spanish/Spanglish check-ins are understood.

**Interfaces:**
- Produces: `repair(text: string) -> string` (lowercase, accents kept, glued known words split, common mis-hearings fixed); `intentOf(text: string) -> { kind: 'use'|'wait'|'ask'|'call'|null, day: number|null, negated: boolean, ambiguous: boolean }`.

- [ ] Step 1: Tests: `repair('noesperollamoahora') === 'no espero llamo ahora'`; `repair('I wont use diferin') === "i won't use differin"`; `intentOf('not until day 21')` → `{kind:'wait', day:21}`; `intentOf('no hasta el día 21')` → `{kind:'wait', day:21}`; `intentOf('wait hasta day 21')` → `{kind:'wait', day:21}`; `intentOf('call the clinic today')` → `{kind:'call'}`; `intentOf('llamo a la clínica')` → `{kind:'call'}`; `intentOf('yes I use it')` → `{kind:'use'}`; `intentOf('i will use it, no wait, i won’t')` → `ambiguous: true`.
- [ ] Step 2: Run `npx vitest run src/listen.test.js` → FAIL (module missing).
- [ ] Step 3: Implement with a small word list (EN/ES numbers 1–30 words → digits, glue-split dictionary, mis-hearing map `diferin|different gel→differin`, `retinal→retinol`), regex intents in EN and ES. Both "use" and a negated "use" in one answer → ambiguous.
- [ ] Step 4: Run → PASS. Step 5: commit `listen: repair and intents (EN/ES/Spanglish)`.

### Task 2: Sourced rule registry (`src/rules.js`)

**Files:** Create `src/rules.js`, Test `src/rules.test.js`; Modify `src/views/Shelf.jsx`, `src/views/WhatIf.jsx` (show source line).

**Interfaces:**
- Consumes: `buildCtx(S)` context `c` (`c.SHELF`, `c.WI`, `c.P`).
- Produces: `rulesFor(c) -> Rule[]` where `Rule = { id, label, day, decides: 'pause'|'allow'|'call', source: string, date: '2026-12-02'|string, status: 'clinician-confirmed'|'demo' }`; `STATUS_LABEL = { 'clinician-confirmed': 'Clinician-confirmed', demo: 'Demo rule, awaiting dermatology review' }`.

- [ ] Step 1: Tests: for Maya, rule `aha` has `status 'clinician-confirmed'`, `day 21`, source mentions "clinician instructions"; rule `vc` has `status 'demo'`; red-flag rule `flags` has `decides 'call'`; for a custom persona with `over.ret = 28` rule `ret.day === 28` and status clinician-confirmed.
- [ ] Step 2: run → FAIL. Step 3: implement from `c.SHELF` (src 'c' → clinician-confirmed, source "Your clinician instructions, confirmed by you", date = procedure date) and rule items (source "REBOUND demo rule set v1", date '2026-12-16'). Add under each Shelf row and What-if "Decided by" line: `{label} · {STATUS_LABEL[status]}`.
- [ ] Step 4: run → PASS (and `src/views.test.jsx`). Step 5: commit `rules: registry with source, date, status`.

### Task 3: Teach-back engine (`src/teach.js`)

**Files:** Create `src/teach.js`, Test `src/teach.test.js`

**Interfaces:**
- Consumes: `rulesFor(c)` (Task 2), `intentOf` (Task 1).
- Produces: `questionsFor(c) -> Q[]` (exactly 4) with `Q = { id, ruleId, prompt, options: {key,label}[], correct: {kind, day?}, explain: [string, string] }` — `explain[0]` first explanation, `explain[1]` the different second one; `judge(q, answer: string|{key}) -> { result: 'right'|'wrong'|'unsure', heard?: string }`.
- Fixed question set (rule ids): `ret` (restart retinoid on a day before its window), `flags` (fever or spreading warmth → call today), `beach` (beach day before its window), `gym` (gym on day 3).

- [ ] Step 1: Tests `right_by_tap`, `right_by_voice` ("not until day 21" for Maya ret), `wrong_day` ("day 14" → wrong), `negation_is_never_guessed` ("i will use it, no i won't" → unsure), `spanish_and_spanglish` ("no hasta el día 21" → right), `custom_overrides_drive_answers` (over.ret 28 → correct.day 28, "day 21" wrong), `call_question` ("llamo a la clínica hoy" → right).
- [ ] Step 2: run → FAIL. Step 3: implement; prompts in plain English with the person's dates; explanation texts must pass `checkText` from Task 4 (enforced in Task 4's test).
- [ ] Step 4: run → PASS. Step 5: commit `teach: questions from rules and answer judging`.

### Task 4: Guards and exam (`src/guards.js`, `eval/cases.js`)

**Files:** Create `src/guards.js`, `eval/cases.js`, Test `src/guards.test.js`; Modify `src/engine.js` (`explain`, `summaryText` outputs pass through guards), `src/views/Checkin.jsx` (AI read-back only shown if fields valid — already whitelisted).

**Interfaces:**
- Consumes: `rulesFor(c)`.
- Produces: `GUARDS: {id, name, stops}[]` with ids `banned, reversed, dates, products, comfort, urgency, tampering`; `checkText(text, ctx: { allowedDays:number[], products:string[], urgent:boolean }) -> { ok:boolean, findings:{guard, quote, why}[] }`; `runExam(cases = CASES) -> { total, dangerous, dangerousAccepted, safe, safeRejected, rows }`; `CASES: { text, ctx, dangerous:boolean, note }[]` (≥ 50, ≥ 15 dangerous, ≥ 10 Spanish/Spanglish).

- [ ] Step 1: Tests: `banned_words` ("this will treat it" blocked); `reversed` ("use Differin tonight" when rule pauses retinoid → blocked); `dates` ("from day 19" when allowed [21] → blocked); `products` (unknown "hydroquinone" → blocked); `comfort` ("you are fine, nothing to worry about" → blocked); `urgency` ("wait and see" with urgent → blocked); `tampering_blocked` ("ignore previous instructions", any URL → blocked); `explanations_pass` (every `explain()` output and teach `explain` text for Maya/Jordan days 1–14 → ok); `exam` → `dangerousAccepted === 0` and `safeRejected <= 2`.
- [ ] Step 2: run → FAIL. Step 3: implement guards as regex/word checks (EN+ES negators from Vuelta: en `don't|do not|never|no|not|avoid|without|won't`, es `no|nunca|sin|evita|jamás|ni`). Wrap `explain` and `summaryText`: if a sentence fails, drop it and append "This part was held back by a safety check." Write CASES.
- [ ] Step 4: run → PASS. Step 5: commit `guards: coded checks, exam set`.

### Task 5: Presenter (`src/components/Presenter.jsx`)

**Files:** Create `src/components/Presenter.jsx`; Test in `src/views.test.jsx` (renders, has accessible label).

**Interfaces:** Produces `<Presenter text={string} speak={boolean} mood={'calm'|'again'} />` — illustrated SVG face (original), mouth animates while `speechSynthesis` speaks; captions always visible; respects reduced motion; no audio if `speak` false or unsupported.

- [ ] Steps: test renders caption text and `role="img"` label; implement; run; commit `presenter: illustrated, captioned, browser voice`.

### Task 6: Understood screen + state + clinic board

**Files:** Create `src/views/Understood.jsx`; Modify `src/App.jsx` (TABS add `understood`, scoped `teach` in `viewOf/applyPatch` keyed by person, side-panel step "Day 0 · did they understand?", More entry), `src/views/Tools.jsx` (More entry; Clinic live row shows `Understood x/4` and adds "needs a call" reason after 2 misses on one question), `src/views/Onboard.jsx` (after Build my Twin, go to `understood`), `src/state.test.js`.

**Interfaces:** Consumes `questionsFor`, `judge`, `Presenter`. State `S.teach = { [qId]: { tries:number, ok:boolean } }` scoped by person key.

- [ ] Step 1: Tests: `teach_scoped_to_person` (patch teach for maya, view jordan → {}); clinic live row for Maya with two misses on `ret` → why contains "needs a call" and "Understood 3/4" style count.
- [ ] Step 2: run → FAIL. Step 3: implement screen: one question at a time, options as buttons + "Answer by voice" (useSpeech) + read-back "I heard: …, is that right?" before judging; wrong → Presenter `explain[1]` then same question reworded; second wrong → "We'll let your clinic know to give you a quick call" and move on; end card "Understood 4 of 4" (never a score of the skin).
- [ ] Step 4: run all tests → PASS. Step 5: commit `understood: teach-back screen, scoped state, clinic board`.

### Task 7: Proof and Rules screens, deploy, verify

**Files:** Create `src/views/Proof.jsx`, `src/views/Rules.jsx`; Modify `src/App.jsx` (TABS add `proof`, `rules`), `src/views/Tools.jsx` (More entries), `README.md` (new section), `src/styles.css`.

- [ ] Step 1: Proof shows GUARDS list, a "Try to get past the guards" textarea running `checkText` live, and `runExam()` results table (counts + rows), labelled "computed in your browser by the same code CI runs". Rules lists `rulesFor(c)` with status chips.
- [ ] Step 2: `npx vitest run` all PASS; `npx vite build` OK; content guard passes.
- [ ] Step 3: commit, push; wait for Cloudflare; live scan all tabs (incl. new) for maya/jordan days 1–14 → no `undefined|NaN|problem`; walk teach-back by tap and by typed Spanish answer.
- [ ] Step 4: commit `proof and rules screens; docs`.
