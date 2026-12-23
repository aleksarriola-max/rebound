/* A problem with a product, told to the company that makes it. The person writes and sends it; REBOUND never says the product
   caused anything. The outcomes are the ones FDA lists for a serious adverse event, in plain words. */
export const OUTCOMES = [
  { k: 'hospital', t: 'I was admitted to a hospital, or it put my life at risk', s: true, urgent: true },
  { k: 'medical', t: 'I needed a clinician to step in', s: true },
  { k: 'germs', t: 'A clinician said germs got into the skin', s: true },
  { k: 'burn', t: 'A burn with blisters or open skin', s: true },
  { k: 'rash', t: 'A strong rash that does not go away', s: true },
  { k: 'look', t: 'A lasting change in how I look, or a lot of hair loss', s: true },
  { k: 'mild', t: 'Stinging, redness or itching that passed', s: false },
];
export const maybeSerious = keys => keys.some(k => (OUTCOMES.find(o => o.k === k) || {}).s);
/* Weekends are skipped; public holidays are not known here and are said so on screen. */
export function addBusinessDays(d, n) { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() % 6) n--; } return x; }
export function reportText({ product, brand, outcomes, start, still, words, c, day, shareProc }) {
  const L = ['Problem after using a product'];
  L.push(`Product: ${[brand, product].filter(Boolean).join(' ') || 'not given'}`, 'Batch number (on the package): ______', `Started on: ${start || 'not given'}`, `Still happening: ${still ? 'yes' : 'no'}`);
  L.push('What happened: ' + (outcomes.length ? OUTCOMES.filter(o => outcomes.includes(o.k)).map(o => o.t.toLowerCase()).join('; ') : 'not given'));
  if (words && words.trim()) L.push('In my words: ' + words.trim().slice(0, 600));
  if (shareProc && c) L.push(`I had ${c.P.proc.toLowerCase()} ${day} days before writing this.`);
  L.push('I do not know whether the product caused this. Please tell me how you will follow up, and keep my details only for this report.');
  return L.join('\n');
}
