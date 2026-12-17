import { describe, it, expect } from 'vitest';
import { buildCtx, parseClinic } from './engine.js';
import { PERS } from './data.js';

const base = (pid, day) => ({ pid, day, over: {}, flags: [], questions: [], ex: null, ob: { owned: null }, custom: null });

describe('rule engine: clinician > rules > explanation', () => {
  it('pauses acids and retinoids until the clinician date for Maya', () => {
    const c = buildCtx(base('maya', 14));
    for (const id of ['aha', 'ret', 'bha', 'bpo']) {
      const p = c.SHELF.find(x => x.id === id);
      expect(p.from).toBe(21);
      expect(c.statusOf(p, 14).k).toBe('wait');
      expect(c.statusOf(p, 21).k).toBe('go');
    }
  });
  it('sends products the clinician never mentioned to "ask"', () => {
    const c = buildCtx(base('maya', 14));
    expect(c.statusOf(c.SHELF.find(x => x.id === 'aze'), 14).k).toBe('ask');
  });
  it('what-if verdict comes only from the date, not from the curve', () => {
    const c = buildCtx(base('maya', 14));
    const ret = c.WI.find(x => x.id === 'ret');
    expect(c.whatIf(ret, 14).verdict).toBe('wait');
    expect(c.whatIf(ret, 14).early).toBe(7);
    const j = buildCtx(base('jordan', 14));
    expect(j.whatIf(j.WI.find(x => x.id === 'ret'), 14).verdict).toBe('go');
  });
  it('flags a trend reversal on Maya day 4 and never names a cause', () => {
    const c = buildCtx(base('maya', 4));
    expect(c.dir('red', 4)).toBe('reversing');
    expect(c.summaryText(4)).not.toMatch(/diagnos|infect|treat/i);
  });
  it('uses inclusive wording for deeper skin tones', () => {
    expect(buildCtx(base('maya', 14)).M.red.label).toBe('Warmth & tone');
    expect(buildCtx(base('jordan', 14)).M.red.label).toBe('Redness');
  });
  it('extracts clinician dates from pasted text', () => {
    const r = parseClinic('No retinoids until day 28. No acids or benzoyl peroxide until day 21.');
    expect(r.map(x => x.id).sort()).toEqual(['aha', 'bpo', 'ret']);
    expect(r.find(x => x.id === 'ret').day).toBe(28);
  });
  it('keeps banned words out of all persona instructions', () => {
    for (const p of Object.values(PERS)) expect(p.clinic.join(' ')).not.toMatch(/diagnos|infect|severity|cure/i);
  });
});

import { makeCode, readCode } from './passcode.js';
it('passport code round trip, privacy and expiry', () => {
  const now = 1_800_000_000_000;
  const c = makeCode('jordan', null, 9, { checkins: false, shelf: true, days: 7 }, now);
  const r = readCode(c, now + 1000);
  expect(r).toMatchObject({ ok: true, pid: 'jordan', day: 9, priv: { checkins: false, shelf: true } });
  expect(readCode(c, now + 8 * 864e5)).toMatchObject({ ok: false, why: 'expired' });
  expect(readCode('x.1.1.zz').ok).toBe(false);
  const own = makeCode('custom', { base: 'jordan', over: { ret: 28, aha: 21 } }, 7, { checkins: true, shelf: true, days: 1 }, now);
  expect(readCode(own, now)).toMatchObject({ ok: true, pid: 'jordan', day: 7, custom: { base: 'jordan', over: { ret: 28, aha: 21 } } });
});
