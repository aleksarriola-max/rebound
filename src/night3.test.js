import { describe, it, expect, afterEach } from 'vitest';
import { readLabel } from './label.js';
import { routeQuestion } from './room.js';
import { buildCtx, parseClinic } from './engine.js';
import { INIT, viewOf, liveDay } from './App.jsx';
import { LABELS3, ROOM3 } from '../eval/night3.js';
import { makeCode, readCode } from './passcode.js';
import { planFrom, planUrl, planPersona } from './paper.js';
import { setBase, startFor, daySince, fmt } from './data.js';
import { icsOf, remindersFor } from './reminders.js';
const ctx = (pid, day, x = {}) => buildCtx(viewOf({ ...INIT, screen: 'app', pid, day, ...x })), c = ctx('maya', 9);
afterEach(() => setBase(null));

it('hard labels: every active is found and nothing harmless is', () => {
  expect(LABELS3.map(([t, w]) => [t, readLabel(t, c, 9).found.map(f => f.id).sort().join(), w.slice().sort().join()]).filter(x => x[1] !== x[2])).toEqual([]);
});
it('everyday label words are not mistaken for a misspelled active', () => {
  for (const t of ['Behentrimonium Methosulfate', 'Glycyrrhetinic Acid', 'Hyaluronic Acid', 'Sodium Hydroxide', 'Hydroxyacetophenone', 'Alpha-Isomethyl Ionone', 'Pantothenic Acid', 'Glutamic Acid', 'Linoleic Acid', 'Lauric Acid', 'Vitamin E', 'Bisabolol', 'Titanium Dioxide', 'Hydrogen Peroxide']) expect(readLabel('Aqua, Glycerin, Squalane, Dimethicone, Carbomer, ' + t, c, 9).found, t).toEqual([]);
});
it('Room: the 32 new questions', () => expect(ROOM3.filter(([q, w]) => ![...w, 'which'].includes(routeQuestion(q, c, 9).verdict)).map(x => x[0])).toEqual([]));

describe('a link never opens with another date', () => {
  const code = makeCode('custom', planFrom('Injectable', [{ id: 'ret', day: 28 }, { id: 'aha', day: 21 }]), 1, { checkins: true, shelf: true, days: 30 });
  it('round trip keeps the dates and the procedure', () => expect(readCode(code).custom).toEqual({ base: 'maya', over: { ret: 28, aha: 21 }, proc: 'Injectable' }));
  it('cut at any point it is refused', () => { for (let i = 0; i < code.length; i++) expect(readCode(code.slice(0, i)).ok, code.slice(0, i)).toBe(false); });
  it('one changed character is refused', () => { for (let i = 0; i < code.length; i++) for (const ch of '0279ab') if (code[i] !== ch) expect(readCode(code.slice(0, i) + ch + code.slice(i + 1)).ok).toBe(false); });
  it('the web address survives encoding', () => expect(readCode(new URL(planUrl(planFrom('Chemical peel', [{ id: 'bpo', day: 14 }]), 'https://x.test')).searchParams.get('plan')).ok).toBe(true));
  it('the patient sees their own procedure', () => expect(planPersona(readCode(code).custom).fields.proc).toBe('Injectable'));
});

describe('the reader without AI never gives an earlier date than the sheet', () => {
  const ids = t => Object.fromEntries(parseClinic(t).map(x => [x.id, x.day]));
  const T = [
    ['No retinol for 10 days', { ret: 10 }], ['no retinol for the first 14 days', { ret: 14 }], ['Avoid retinol for 48 hours', { ret: 2 }], ['Avoid retinol 3-4 weeks', { ret: 28 }], ['Retinol: resume after 2 to 3 weeks', { ret: 21 }],
    ['No glycolic until day 21, no retinol until day 28', { aha: 21, ret: 28 }], ['Until day 21 avoid retinol and glycolic', { ret: 21, aha: 21 }], ['No retinol, glycolic or benzoyl peroxide until day 21', { ret: 21, aha: 21, bpo: 21 }],
    ['Sin retinol por 4 semanas', { ret: 28 }], ['Pas de rétinol pendant 4 semaines', { ret: 28 }], ['No use ácido glicólico hasta el día 21', { aha: 21 }], ["Pas d'acide glycolique jusqu'au jour 21", { aha: 21 }], ['Sin peróxido de benzoilo dos semanas', { bpo: 14 }],
    ['Retinol once a week after day 28', { ret: 28 }], ['No retinol until day 14. No retinol near the eyes until day 28', { ret: 28 }], ['Restart retinol on January 5', {}], ['Use sunscreen every 2 hours', {}], ['No retinol 1.5 months', {}],
  ];
  for (const [t, w] of T) it(t, () => expect(ids(t)).toEqual(w));
});

describe('a person with their own plan gets real dates', () => {
  it('day 0 is counted from the day the link was opened, across a clock change', () => {
    const open = new Date(2027, 2, 13, 23, 50), start = startFor(1, open);
    expect(start).toBe('2027-03-12');
    expect([daySince(start, open), daySince(start, new Date(2027, 2, 14, 0, 5)), daySince(start, new Date(2027, 2, 16, 12))]).toEqual([1, 2, 4]);
  });
  it('their calendar and their screen show the same date, and nothing falls in the past', () => {
    const plan = { ...planFrom('Chemical peel', [{ id: 'ret', day: 28 }]), start: '2027-03-12' };
    setBase(plan.start); const k = buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'custom', custom: plan, day: 1 }));
    expect(fmt(28)).toBe('Apr 9'); expect(icsOf(remindersFor(k, 1).filter(r => r.day === 28))).toContain('DTSTART:20270409T190000');
    expect(remindersFor(k, 1).every(r => r.day > 1)).toBe(true);
  });
  it('opens on the real day, capped at what the curve covers; the demo people do not move', () => {
    const s = { pid: 'custom', day: 1, custom: { start: '2027-03-12' } };
    expect(liveDay(s, new Date(2027, 2, 17)).day).toBe(5); expect(liveDay(s, new Date(2027, 5, 1)).day).toBe(14); expect(liveDay({ pid: 'maya', day: 9, custom: s.custom }).day).toBe(9);
    setBase(null); expect(fmt(21)).toBe('Dec 23'); setBase('nonsense'); expect(fmt(21)).toBe('Dec 23');
  });
});
import { LABELS3B, SHEETS3B } from '../eval/night3.js';
it('second lists, after the fixes; "Week 4" stays a question for the clinician', () => {
  expect(LABELS3B.filter(([t, w]) => readLabel(t, c, 9).found.map(f => f.id).sort().join() !== w.slice().sort().join()).map(x => x[0].slice(55))).toEqual([]);
  for (const [t, w] of SHEETS3B) { const g = Object.fromEntries(parseClinic(t).map(x => [x.id, x.day])); if (t.startsWith('Week')) expect(g).toEqual({}); else expect(g, t).toEqual(w); }
});
import { missingDates } from './paper.js';
describe('the clinic sets the day of the procedure', () => {
  const p = planFrom('Injectable', [{ id: 'ret', day: 28 }], '2027-03-04'), code = makeCode('custom', p, 1, { checkins: true, shelf: true, days: 30 });
  it('travels in the link, so opening late or early never moves a date', () => { expect(readCode(code).custom.start).toBe('2027-03-04'); setBase(readCode(code).custom.start); expect(fmt(28)).toBe('Apr 1'); });
  it('a product named without a clear date is pointed out', () => {
    expect(missingDates('Week 4: retinol ok. No glycolic until day 21', [{ id: 'aha', day: 21 }]).map(x => x.id)).toEqual(['ret']);
    expect(missingDates('Keep the area clean.', [])).toEqual([]);
  });
});
