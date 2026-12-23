# Night log, 22 to 23 December 2026

## Block 1
- Attacked the crisis protocol shipped that evening: it missed 22 of 28 common phrasings. Rebuilt as `src/safety.js`, shared by the companion, the Room and the check-in, with a separate reply for medical emergencies.
- A second unseen list showed any word list generalises badly (2 of 8), so an AI listener was added that can only raise an alarm (`/api/listen`). Third unseen list: fixed list 0 of 16, AI listener 16 of 16, no false alarm in 16. Written by us, no clinician involved.
- Pregnancy, breastfeeding and accidental use now go to the clinic instead of getting a product date.
- Audience and price research put on the Brandstorm screen with sources; Simple view (three lines, large text); WhatsApp links for the plan and the helper message.
- Open: a specialist must review the crisis and emergency wording. No data found on how many people misread aftercare sheets.

## Block 2, first minute and accessibility
- Audited 18 screens in light and dark with axe-core: 149 findings before, 0 after. Automated checks find only part of the problems; nobody has tried it with a real screen reader yet.
- Worst ones: in dark mode the microphone button was close to unreadable; Proof was 321 px wider than a phone screen.
- Smallest text raised to 12 px except inside charts; larger targets; one name per screen for screen readers and the browser tab; focus follows the change of screen; skip button.
- Start shows the one decision first; professional entries grouped apart; More grouped in three.
- Fonts now ship with the site, so no visitor data goes to Google Fonts. On slow or data-saving lines the hero loads one frame, not 48.
- The offline claim was not true after a single visit; now it is, tested with the network off.
- "still within the normal band" sounded like reassurance; it now says "inside the usual band".
- Found while working: 303 tests passed with the whole app broken by a missing import. `src/screens.test.jsx` now opens every screen for every person.
