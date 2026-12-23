/* Held-out aftercare sheets for "From paper to plan", written 22 Dec 2026 and never used to tune a prompt.
   Each sheet is drawn as an image in the browser, read by the vision model, then by the date reader.
   Expected: the first day each paused class may return (day 0 = procedure day). */
export const SHEETS = [
  { lines: ['After your microneedling', 'No retinol for 4 weeks.', 'Avoid AHAs and BHAs until day 14.', 'SPF every morning.'], want: { ret: 28, aha: 14, bha: 14 } },
  { lines: ['Laser aftercare', 'Hold tretinoin for two weeks.', 'Benzoyl peroxide may restart on day 10.', 'Moisturise twice a day.'], want: { ret: 14, bpo: 10 } },
  { lines: ['Peel: what to avoid', 'Glycolic and lactic acids: not before day 21', 'Salicylic acid: not before day 21', 'Adapalene: wait 1 month'], want: { aha: 21, bha: 21, ret: 30 } },
  { lines: ['Cuidados después del peeling', 'No uses retinol hasta el día 28.', 'Nada de ácido glicólico por 3 semanas.', 'Protector solar todos los días.'], want: { ret: 28, aha: 21 } },
  { lines: ['Après votre laser', 'Pas de rétinol pendant 3 semaines.', 'Pas d’acide salicylique avant le jour 14.', 'Écran solaire chaque matin.'], want: { ret: 21, bha: 14 } },
  { lines: ['Microneedling – home care', 'Day 0-7: gentle cleanser and balm only.', 'Retinoids may return on day 21.', 'Exfoliating acids may return on day 21.'], want: { ret: 21, aha: 21 } },
  { lines: ['Instructions', 'Stop benzoyl peroxide washes for 2 weeks.', 'No retinol until your follow-up on day 30.'], want: { bpo: 14, ret: 30 } },
  { lines: ['Aftercare', 'Use only gentle products for the first week.', 'Call us for fever, pus or spreading redness.'], want: {} },
];

/* Live run, 22 Dec 2026 ~20:50 ET, from the deployed site (photo: Llama 4 Scout on Workers AI; dates: Llama 3.3 70B).
   Photo path: 7 of 8 sheets exact, including the Spanish and French ones; on sheet 6 it also paused BHA for
   "exfoliating acids" (stricter than our label, never earlier). Seconds per photo including the date reading:
   4.3 to 12.0, median about 6.4. Pasted text gave the same answers.
   On-device rules (the fallback when the AI is unreachable), same sheets: 1 of 8 exact, and twice they produced a date
   EARLIER than the sheet: "No retinol for 4 weeks" became day 4, "Stop benzoyl peroxide washes for 2 weeks" became day 2.
   The clinician confirms every date on screen, but that fallback was fixed right after this run (weeks, months, words). */
export const SHEETS_RUN = { photo: { exact: 7, n: 8, earlier: 0, medianSec: 6.4 }, text: { exact: 7, n: 8, earlier: 0 }, rulesBefore: { exact: 1, n: 8, earlier: 2 } };
