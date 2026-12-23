# AGENTS.md (read this first)

REBOUND is our entry for L'Oréal Brandstorm 2027. README.md explains the product. These rules come from our own projects (Vuelta, Outsette, FARO, Night Desk) and from mistakes made in this one.

## Rules that don't bend
- **Agents propose, code checks, a person decides.** No model output may skip `checkText` (`src/guards.js`), `acceptPhrasing` (`src/companion.js`) or `cleanIdeas` (`src/ideas.js`).
- **A clinic's date never moves earlier.** Not by insisting, not by an AI, not by an edited link. `src/thread.js` holds it in a talk; `src/seal.js` holds it in a link.
- **The model reads; code keeps only what is in the text.** A date the AI reports that is not written in the sheet is blanked (`grounded` in `src/ai.js`).
- **A bare yes needs every word understood** (`src/doubt.js`). Do not make the list of harmless words longer to get more yeses: we tried, and wrong ones came back.
- **Question the exam too.** Ours once counted "asked back" as a yes and reported 45 of 45. When a score is perfect, look for the mistake in the score.
- **Question what we know.** A demo rule is checked against published guides (`src/crosscheck.js`); if some kinds of procedure need longer, it asks.
- **An alarm is never talked down.** It ends only when the person says they reached someone. A second AI listener may raise an alarm, never lower one.
- **The first run is kept.** New test sentences are written and run once before the code changes for them, and that score is written down. Never delete or relabel a case to improve a score.
- **Never invent** users, figures, quotes or clinical claims. Everything simulated says so on the screen.
- **Not hearing someone is not a wrong answer.** An unclear answer asks again.
- Only L'Oréal Dermatological Beauty products. No copies of packs or logos. No real faces.
- Banned words in the interface are listed in `src/content.test.js`.
- No feature that needs a password, a purchase or a message to someone without the owner's yes.

## Before every commit
`npm run check` runs everything: tests, secrets, build and weight. Work on a branch, look at the preview on a phone width, then merge.

## Known gaps, on purpose
Tests written by us, not by patients. No dermatologist has reviewed the rules. The seal proves a plan was not changed, not who the clinic is; pharmacist passport links are not sealed.
