/* The bottle that says "not yet". A passive tag on the bottle only holds a web address with a product class;
   the date comes from the plan on the phone that taps it, so one bottle answers each person differently. */
export const TAP_PEOPLE = ['maya', 'jordan', 'samuel'];
export const TAP_DAY = 14;
export const TAPS = { aha: 'glycolic serum', ret: 'retinoid gel', vc: 'vitamin C serum', bha: 'salicylic cleanser', bpo: 'benzoyl peroxide gel', scr: 'scrub', nia: 'niacinamide serum', cica: 'barrier balm', spf: 'sunscreen' };
const SAID = {
  en: { wait: (x, n, d) => `Not yet. ${n === 1 ? 'One more night' : n + ' more nights'} for this ${x}. It opens on day ${d}.`, go: x => `Your date is here. This ${x} is open for you.` },
  es: { wait: (x, n, d) => `Todavía no. ${n === 1 ? 'Falta una noche' : `Faltan ${n} noches`}. Se abre el día ${d}.`, go: () => 'Llegó tu fecha. Ya se abre para ti.' },
  fr: { wait: (x, n, d) => `Pas encore. ${n === 1 ? 'Encore une nuit' : `Encore ${n} nuits`}. Il s'ouvre le jour ${d}.`, go: () => "C'est ta date. Il s'ouvre pour toi." },
};
export function tapOf(c, id, day, lang = 'en') {
  const p = TAPS[id] && c.SHELF.find(x => x.id === id);
  if (!TAPS[id]) return null;
  if (!p || p.ask) return { id, st: 'ask', day, from: null, left: null, what: TAPS[id], by: null, line: 'This one is not on your plan. Ask your clinic before you open it.' };
  const flagged = !!(c.S && c.S.flags && c.S.flags.length), open = day >= p.from, left = Math.max(0, p.from - day);
  const st = flagged ? 'call' : open ? 'go' : 'wait';
  return { id, st, day, from: p.from, left, what: TAPS[id], by: p.src === 'c' ? 'clinic' : 'rule', line: flagged ? 'Contact your clinic first. You ticked a warning sign.' : SAID[lang][open ? 'go' : 'wait'](TAPS[id], left, p.from) };
}
export const tapUrl = (id, origin = typeof location !== 'undefined' ? location.origin : 'https://rebound-8xg.pages.dev') => `${origin}/?tap=${id}`;
/* Writing a tag from the page itself: Chrome on Android only. Elsewhere any free NFC app can write the same address. */
export const canWrite = () => typeof window !== 'undefined' && 'NDEFReader' in window;
export async function writeTag(id) { const w = new window.NDEFReader(); await w.write({ records: [{ recordType: 'url', data: tapUrl(id) }] }); }
