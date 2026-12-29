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

## Lessons from the eight audits (Dec 23, 2026)
- A date nobody could read is stored as `null` and always means "ask your clinic". Never `''`, never the default date.
- What comes out of storage goes through `src/state.js` first. What comes into the server goes through `server/body.js`.
- An answer that sends the person to a human (`call`, `emergency`, `crisis`) is never dropped, even if they already wrote something else.
- Anything read with `await` must check that the text, day or person it was asked for is still the one on screen.
- `src/audit.test.jsx` keeps one test per fault found. Check the branch preview, endpoints included, before merging: they can start a minute after the page.
- Call a model before you rely on it: three fallbacks here had been retired, and a model page can outlive its model.
- Two AIs that agree are not a check. On 60 sheets they made the same dangerous mistake 17 of 18 times; the check on the text caught all 18.
- Screens in `VIEWS` (`src/App.jsx`) load after the first one. Add new secondary screens there.
- Never report a result for all skin tones as one average. The photo check read 72% and hid a 0% on type VI (`eval/photo-tones.mjs`).
- The check-in stays at three taps, and `Contact my clinic` stays on every screen inside the app.
- A word list is never enough for symptoms: ours caught 5 of 30 unseen sentences. When a message is not understood, ask with buttons and offer the clinic. Report escalations by skin tone, and false alarms next to them (`eval/duet/REPORT.md`).
- One promise everywhere: "A passport for your skin" (Aleks, Dec 28, 2026): stamp what you put on, see if it helps, one QR for any clinic. Ren and the recovery plan are one chapter of it. Three tabs only: Today, My bag, Passport. Say what the AI does: it reads and listens, rules decide, it can raise an alarm and never lower one.
- Before publishing, press like a finger at 390x664, 1024x768, 1366x650 and 1440x900 (`eval/press-checkin.mjs`). Instant clicks in tests miss covered buttons.
- The start is a story, not a page to read: a character, one question per screen, and the answer happens in the scene (`src/views/Story.jsx`). One main button at a time. New ideas go inside the story or under "More", never on the first screen. Aleks rejected the text-first version on Dec 28, 2026.
- On deeper skin, warmth is drawn darker, never red. Scenes: `blender/night.py`, then `blender/night_pack.sh`.
- A late video never switches the story to still pictures for good (`src/components/Scene.jsx`). It passed locally and failed live: check the live site in a real browser with `video.on`.
- The app remembers, orders and connects. It never says a product is good or bad for someone, or that the skin will improve (Aleks, Dec 29, 2026). It shows counts (days, stamps, the person's own notes) and leaves the judgement to them and their professional.
- A suggestion to buy says why, where the idea comes from and that it is from L'Oréal brands; it offers other lines, accepts a no, and stops when nothing is missing (`next` in `src/store.js`). No actives, no prices, no payments.
- `useEffect(() => window.scrollTo(0, 0))` breaks in new Chrome, where it returns a promise. Use braces.
- A simulated photo hides the failure that matters. Ours read perfectly; the first real photo of a pouch made the reader invent 22 brands. Test readers on real photos, keep a group no version has seen, and give a writing model a witness that cannot write (`readShelf` in `functions/api/sheet.js`, `eval/shelf-photos.md`).
- `src/catalog.js` holds only what a brand's public pages listed that day. Listings closed to automatic reading by a site's rules stay closed. No real charge anywhere: the order is a demo and says so.
