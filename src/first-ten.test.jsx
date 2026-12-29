import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import DayThree from './components/DayThree.jsx';
import QuickCheck from './components/QuickCheck.jsx';
import Limits, { TONE_TEST } from './components/Limits.jsx';
import { buildCtx } from './engine.js';
import { INIT, viewOf, sanitize } from './App.jsx';
import { repair } from './state.js';
import { FEEL, feelOf, saveQuick, undoQuick, telOf } from './quick.js';
import { direction, labWarm, warmOf, WARM_LIMIT } from './photoCompare.js';
import { run } from '../eval/photo-tones.mjs';
const html = x => renderToString(x).replace(/<!-- -->/g, ''), st = (pid, day, x) => ({ ...INIT, screen: 'app', pid, day, ...x }), ctx = s => buildCtx(viewOf(s));

it('the first screen shows expected, real, next step and who decides, and says the person is invented', () => {
  const h = html(<DayThree c={ctx(st('maya', 3))} />); for (const t of ['Expected', 'Maya says', 'not until day 21', 'Your clinic', 'Fixed rules', 'AI reads and listens', 'never lower one', 'Not a medical assessment', 'Invented person']) expect(h).toContain(t);
});
describe('three-tap check-in', () => {
  it('worse always turns the curve up and calmer never does, for every person and day', () => {
    for (const pid of ['maya', 'jordan', 'samuel']) for (let day = 1; day <= 14; day++) for (const [k] of FEEL) {
      const s = st(pid, day), n = { ...s, ...saveQuick(ctx(s), day, k)(s) }, d = ctx(n).dir('red', day); expect([pid, day, k, d === 'reversing']).toEqual([pid, day, k, k === 'worse']); if (k === 'calm') expect(d).not.toBe('reversing');
    }
  });
  it('can be undone', () => { const s = st('maya', 9), n = { ...s, ...saveQuick(ctx(s), 9, 'worse')(s) }; const u = { ...n, ...undoQuick(ctx(n), 9)(n) }; expect(ctx(u).A('red', 9)).toBe(ctx(s).A('red', 9)); expect(u.feelBy).toEqual({}); });
  it('a warning sign or "worse" always shows the clinic', () => {
    const s = st('maya', 9); expect(html(<QuickCheck c={ctx({ ...s })} S={{ ...viewOf(s), flags: ['Fever or feeling unwell'] }} />)).toContain('Contact my clinic');
    const n = { ...s, ...saveQuick(ctx(s), 9, 'worse')(s) }; expect(html(<QuickCheck c={ctx(n)} S={viewOf(n)} />)).toContain('Contact my clinic');
  });
  it('hears a direction only when it is plain', () => { for (const [t, v] of [['It feels worse today', 'worse'], ['mucho mejor hoy', 'calm'], ['about the same', 'same'], ['not better', null], ['no está peor', null], ['worse in the morning, better now', null], ['it itches', null]]) expect([t, feelOf(t)]).toEqual([t, v]); });
  it('keeps only a real number for the clinic', () => { expect(telOf('+1 (555) 010-2030')).toBe('+15550102030'); for (const x of ['', '911', 'abc', null, '1'.repeat(20)]) expect(telOf(x)).toBe(''); });
  it('damaged answers are dropped', () => { expect(sanitize(repair({ ...INIT, feelBy: { a: 'worse', b: 5, c: '<b>' }, clinicTel: 5 }, INIT))).toMatchObject({ feelBy: { a: 'worse' }, clinicTel: '' }); });
});
describe('photo comparison by skin tone', () => {
  it('the table on screen is the measured one, tone by tone', () => { const a = run(100, 0.1, labWarm, 2), b = run(100, 0.1, warmOf, WARM_LIMIT); expect(TONE_TEST).toEqual(Object.keys(a).map(t => [t, a[t].seen, b[t].seen])); for (const t in b) expect(b[t].falseAlarm).toBe(0); }, 60000);
  it('shows the failure and its limits', () => { const h = html(<Limits />); expect(h).toMatch(/72%\. On the deepest tone it saw nothing/); expect(h).toMatch(/not people/); expect(h).toMatch(/no dermatologist has reviewed/); });
  it('never compares with a measure from the old version', () => expect(direction({ heat: 9, tone: 0 }, { warm: 1, tone: 0 })).toBe(null));
});
