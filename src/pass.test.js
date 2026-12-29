import { it, expect, describe } from 'vitest';
import { blank, mend, addItem, stamp, status, since, fit, missing, share, openShare, suggest, openSuggest, demo, add, gap, iso, usesOf, streak, KINDS, pageDay } from './pass.js';
import { plain, answer, alarm, kindOf, hear, summary, named } from './passSay.js';
import { clean } from '../functions/api/pass.js';
const T = '2026-12-28', mk = f => { const p = blank(); f(p, (id, kind, n, x) => p.items.push({ id, name: id + ' thing', kind, slot: KINDS[kind].slot, since: add(T, -n), by: 'me', ...x })); return mend(p); };
const run = (p, id, from, to, a, b) => { for (let n = from; n >= to; n--) { const d = add(T, -n); p.stamps[d] = { ...(p.stamps[d] || {}), PM: [...((p.stamps[d] || {}).PM || []), id] }; } };
describe('since: what the notes can and cannot say', () => {
  const base = (before, after, more = () => {}) => mk((p, I) => { I('cream', 'moist', 20); run(p, 'cream', 20, 1); for (let n = 34; n > 20; n--) p.feel[add(T, -n)] = before; for (let n = 20; n >= 0; n--) p.feel[add(T, -n)] = after; more(p, I); });
  const v = p => since(p, p.items[0], T).v;
  it('compares only when it is fair', () => { expect(v(base(2, 4))).toBe('calmer'); expect(v(base(4, 3))).toBe('worse'); expect(v(base(3, 3))).toBe('same'); });
  it('two new things in one week: cannot tell', () => { expect(v(base(2, 4, (p, I) => I('acid', 'aha', 17)))).toBe('mixed'); expect(v(base(2, 4, (p, I) => I('acid', 'aha', 60)))).toBe('calmer'); });
  it('stopping something the same week counts too', () => expect(v(base(2, 4, (p, I) => I('old', 'vc', 90, { end: add(T, -19) })))).toBe('mixed'));
  it('after a procedure the skin was recovering anyway', () => expect(v(base(2, 4, p => { p.proc = { name: 'Laser', on: add(T, -22), until: {} }; }))).toBe('healing'));
  it('three bad days in a row win over everything', () => expect(v(base(3, 1))).toBe('rough'));
  it('few uses or no notes before: says so', () => { const p = mk((p, I) => { I('cream', 'moist', 4); run(p, 'cream', 4, 1); }); expect(v(p)).toBe('early'); const q = mk((p, I) => { I('cream', 'moist', 20); run(p, 'cream', 20, 1); for (let n = 15; n >= 0; n--) p.feel[add(T, -n)] = 4; }); expect(v(q)).toBe('nobase'); });
});
describe('the clinic\'s date', () => {
  const p = mk((p, I) => { I('ret', 'ret', 40); p.proc = { name: 'Microneedling', on: add(T, -3), until: { ret: 21 } }; });
  it('sleeps until the day, wakes on it, and never guesses', () => { expect(status(p, 'ret', T)).toMatchObject({ st: 'sleep', left: 18 }); expect(status(p, 'ret', add(T, 17)).st).toBe('sleep'); expect(status(p, 'ret', add(T, 18)).st).toBe('ok'); expect(status(p, 'aha', T).st).toBe('ask'); expect(status(p, 'moist', T).st).toBe('ok'); });
  it('comes first when someone recommends something', () => { expect(fit(p, 'ret', T).v).toBe('sleep'); expect(fit(p, 'vc', T).v).toBe('ask'); expect(fit(p, 'spf', T).v).toBe('fits'); });
});
it('a suggestion is checked for repeats, clashes and too much at once', () => { const p = mk((p, I) => { I('a', 'cleanser', 90); I('c', 'vc', 90); I('m', 'moist', 5); }); expect(fit(p, 'vc', T).v).toBe('have'); expect(fit(p, 'bpo', T).v).toBe('clash'); expect(fit(p, 'nia', T)).toMatchObject({ v: 'crowd', left: 9 }); expect(fit(p, 'spf', T).v).toBe('fits'); expect(missing(p)).toEqual(['spf']); });
describe('the QR', () => {
  const p = demo(T), code = share(p, T);
  it('carries the products and gives the same answers at the counter', () => { const o = openShare(code, T); expect(o.ok).toBe(true); expect(o.p.items.map(i => i.kind)).toEqual(p.items.filter(i => i.since).map(i => i.kind)); expect(o.feel).toHaveLength(7); for (const k in KINDS) expect(fit(o.p, k, T).v, k).toBe(fit(p, k, T).v); });
  it('is short enough to scan', () => { let q = demo(T); for (let i = 0; i < 7; i++) q = addItem(q, { name: 'A very long product name number ' + i, kind: 'other' }, T); expect(share(q, T).length).toBeLessThan(1100); });
  it('has no name of the person, and hides how the skin felt when asked', () => { expect(atob(code.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))).not.toMatch(/Maya/); expect(openShare(share(p, T, { feel: false }), T).feel).toBe(null); });
  it('expires, and refuses changed or broken codes', () => { expect(openShare(code, add(T, 8)).why).toBe('old'); for (const x of ['', 'x', code.slice(0, -4), 'A' + code.slice(1), code.replace('.', '')]) expect(openShare(x, T).ok).toBe(false); });
  it('a suggestion comes back whole', () => { expect(openSuggest(suggest({ kind: 'spf', name: 'Anthelios SPF 50' }, T), T)).toMatchObject({ ok: true, kind: 'spf', name: 'Anthelios SPF 50', slot: ['AM'] }); expect(openSuggest(code, T).ok).toBe(false); expect(openShare(suggest({ kind: 'spf', name: 'x' }, T), T).ok).toBe(false); });
});
it('stored junk never breaks the passport', () => { for (const x of [null, 5, 'a', [], { items: 5, stamps: [], feel: 'x' }, { items: [{ id: 'a' }, { id: 'b', kind: 'zz', name: 'x' }, null] }, { items: [{ id: 'a', kind: 'moist', name: 'ok', since: '2026-99-99', slot: 'PM' }], stamps: { '2026-12-01': { PM: ['a', 'ghost', 'a'] }, bad: {} }, feel: { '2026-12-01': 9 } }]) expect(() => { const p = mend(x); share(p, T); streak(p, T); }).not.toThrow(); });
it('a stamp can be taken back', () => { let p = addItem(blank(), { name: 'x', kind: 'moist' }, T); const id = p.items[0].id; p = stamp(p, id, T, 'PM'); expect(usesOf(p, id)).toBe(1); p = stamp(p, id, T, 'PM', false); expect(usesOf(p, id)).toBe(0); });
describe('talking to it', () => {
  const p = demo(T), L = t => plain(p, t); p.items.push({ id: 'sp', name: 'Anthelios UVAir Serum Sunscreen', kind: 'spf', slot: ['AM'], since: add(T, -40), by: 'me' });
  it('without AI it stamps only what is plainly said', () => { expect(L('I put on the moisturizer and the sunscreen').used).toEqual(['mo', 'sp']); expect(L('me puse la crema hidratante y me arde').feel).toBe(2); for (const t of ['I did not use the sunscreen', 'no me puse el protector', 'tomorrow I will use vitamin C', 'can I use vitamin C?', '¿puedo usar la vitamina C?', 'olvidé el limpiador']) expect(L(t).used, t).toEqual([]); });
  it('answers come from the passport', () => { expect(answer(p, L('since when do I use vitamin C?'), T)).toMatch(/6 days/); expect(answer(p, L('¿desde cuándo uso la vitamina C?'), T, 'es')).toMatch(/6 días/); expect(answer(p, L('¿qué me falta hoy?'), T, 'es')).toMatch(/Anthelios/); expect(answer(p, { ask: 'bad' }, T)).toMatch(/not proof/); expect(answer(demo(T), plain(demo(T), '¿Qué me falta?'), T, 'es')).toMatch(/no hay protector solar/); expect(answer(p, { ask: 'works', item: 'mo' }, T)).toMatch(/can’t tell you if it works/); });
  it('alarms are read before anything else', () => { expect(alarm(p, 'my throat is closing', T)).toBeTruthy(); expect(alarm(p, 'me puse la crema', T)).toBe(null); });
  it('AI that fails falls back, and an unknown id never becomes a stamp', async () => { expect((await hear(p, 'I put on the sunscreen', async () => { throw 0; })).src).toBe('here'); const c = clean('say', { do: 'log', used: ['mo', 'zzz'], feel: 9, ask: 'hack' }, { text: 'x', items: [{ id: 'mo' }] }); expect(c).toEqual({ do: 'log', used: ['mo'], feel: null, slot: null, ask: 'none', item: null }); });
});
it('the label beats the model: a retinoid is never filed as a cream', () => { expect(kindOf('Night Cream. Aqua, Glycerin, Retinol, Tocopherol', 'moist')).toBe('ret'); expect(kindOf('Aqua, Glycerin, Niacinamide, Ceramide NP', 'moist')).toBe('moist'); expect(kindOf('Aqua, Zinc Oxide', 'spf')).toBe('spf'); expect(clean('product', { name: 'Totally Invented Miracle', kind: 'spf' }, { text: 'CeraVe Moisturizing Cream' }).name).toBe(''); });

describe('small things that would annoy a person', () => {
  it('a night that runs past midnight stays on its page until 4', () => { expect(pageDay(new Date(2026, 11, 29, 0, 20))).toBe('2026-12-28'); expect(pageDay(new Date(2026, 11, 29, 4, 1))).toBe('2026-12-29'); });
  it('"the cream" is understood when there is one, and left alone when there are two', () => {
    const one = mk((p, I) => { I('a', 'moist', 5); I('b', 'spf', 5); }); expect(named(one, 'Me puse la crema y me arde').map(i => i.id)).toEqual(['a']);
    const two = mk((p, I) => { I('a', 'moist', 5); I('c', 'calm', 5); }); expect(named(two, 'me puse la crema')).toEqual([]);
  });
  it('the summary for a clinic holds only what is in the passport, in both languages', () => { const p = demo(T); for (const l of ['en', 'es']) { const s = summary(p, T, l); for (const i of p.items.filter(i => i.since && !i.end)) expect(s).toContain(i.name); expect(s).not.toMatch(/Maya/); } });
});
it('a moisturizer with SPF on the pack counts as sunscreen', () => { expect(kindOf('Cetaphil Daily Facial Moisturizer SPF 15', 'moist')).toBe('spf'); expect(kindOf('Retinol cream SPF 15', 'moist')).toBe('ret'); });
it('when the model cannot place a label, the plain words on it can', () => { expect(kindOf('Daily Lotion Moisturizing Ceramides + SPF 30 89 ml', 'other')).toBe('spf'); expect(kindOf('Baume calming', 'other')).toBe('calm'); expect(kindOf('Hand towel', 'other')).toBe('other'); expect(kindOf('Night Serum retinol SPF 15', 'other')).toBe('ret'); });
it('a shelf photo keeps each name exactly as it was read, and the model only sorts lines', () => { const text = '1. CeraVe Hydrating Facial Cleanser\n- Vichy Minéral 89 Daily Booster\nhello there'; const r = clean('shelf', { items: [{ line: 1, kind: 'cleanser', name: 'Miracle Peel' }, { line: 2, kind: 'nope' }, { line: 2, kind: 'ha' }, { line: 9, kind: 'aha' }, null] }, { text }); expect(r.items).toEqual([{ name: 'CeraVe Hydrating Facial Cleanser', kind: 'cleanser' }, { name: 'Vichy Minéral 89 Daily Booster', kind: 'other' }]); expect(clean('shelf', {}, { text }).items).toEqual([]); });
