/* Held-out check-ins, written on 22 Dec 2026 and never used to tune the prompt or the rules.
   Each line: text, then the fields a careful person would fill in. Used to compare Workers AI with the on-device rules. */
const F = (itch, tight, sleep, sun, missed, gym) => ({ itch, tight, sleep, sun, missed, gym });
export const CHECKINS = [
  ['Slept like a baby, skin feels a bit tight around the nose', F(false, true, 'good', false, false, false)],
  ['itchy all afternoon, did not go to the gym today', F(true, false, null, false, false, false)],
  ['Forgot my sunscreen this morning and walked to class in the sun', F(false, false, null, true, true, false)],
  ['no itching at all, no sun, stayed inside', F(false, false, null, false, false, false)],
  ['Me pica un poco y dormí fatal', F(true, false, 'poor', false, false, false)],
  ['fui al gym y sudé mucho, la piel se siente tirante', F(false, true, null, false, false, true)],
  ['Skipped the balm last night, oops', F(false, false, null, false, true, false)],
  ['Couldnt sleep, face feels dry and pulling', F(false, true, 'poor', false, false, false)],
  ['Played tennis outside for an hour', F(false, false, null, true, false, true)],
  ['all good today honestly', F(false, false, null, false, false, false)],
  ['dormí bien, nada de comezón', F(false, false, 'good', false, false, false)],
  ['me olvidé el protector solar y estuve en la playa', F(false, false, null, true, true, false)],
  ['Super itchy on the cheeks, slept ok', F(true, false, 'good', false, false, false)],
  ['did a 30 min run, sweaty, skin fine', F(false, false, null, false, false, true)],
  ['Tight skin, but I did not miss anything in my routine', F(false, true, null, false, false, false)],
  ['ngl i slept terrible and my face itches', F(true, false, 'poor', false, false, false)],
  ['Spent the afternoon at the park, wore a hat and SPF', F(false, false, null, true, false, false)],
  ['no gym, no sun, just tired', F(false, false, null, false, false, false)],
  ['I skipped my morning cleanser because I was late', F(false, false, null, false, true, false)],
  ['me siento la piel seca y estirada, hoy no hice ejercicio', F(false, true, null, false, false, false)],
  ['Yoga at home, a little sweaty', F(false, false, null, false, false, true)],
  ['Bit of itch near the jaw, otherwise great sleep', F(true, false, 'good', false, false, false)],
  ['Was out in the sun walking the dog for two hours', F(false, false, null, true, false, false)],
  ['tuve comezón toda la noche y no dormí', F(true, false, 'poor', false, false, false)],
];
export const FIELDS = ['itch', 'tight', 'sleep', 'sun', 'missed', 'gym'];
export function scoreFields(rows) {
  let ok = 0, n = 0, perfect = 0;
  for (const { want, got } of rows) { let all = true; for (const k of FIELDS) { n++; if ((got[k] ?? null) === want[k]) ok++; else all = false; } if (all) perfect++; }
  return { fieldOk: ok, fields: n, perfect, items: rows.length };
}

/* Live Workers AI run, 22 Dec 2026 ~16:30 ET, from the deployed site, one call per line (24 of 24 answered, all by
   @cf/meta/llama-3.3-70b-instruct-fp8-fast, median 569 ms, slowest 4,107 ms). Raw text was sent, without the
   on-device spelling repair the app applies first. Code per line: itch tight sleep(g/p/n) sun missed gym. */
export const AI_RUN_2026_12_22 = ['01g000', '10n000', '00n110', '00n000', '10p000', '01n001', '00n010', '01p000', '00n101', '00n000', '00g000', '00n110',
  '10g000', '00n101', '01n000', '10p000', '00n100', '00p000', '00n010', '01n010', '00n001', '10g000', '00n100', '10p000'];
export const decode = s => ({ itch: s[0] === '1', tight: s[1] === '1', sleep: s[2] === 'g' ? 'good' : s[2] === 'p' ? 'poor' : null, sun: s[3] === '1', missed: s[4] === '1', gym: s[5] === '1' });
