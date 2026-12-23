import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { newKey, sealCode, openSeal } from './seal.js';
import { sealedPlan, planFrom } from './paper.js';
import { makeCode, checkOf, readCode } from './passcode.js';
import { planFromLink } from './App.jsx';
import { grounded } from './ai.js';
import { slipped } from './steady.js';
import { progress, summary } from './run.js';
import { cardHtml } from './card.js';
import { check } from '../scripts/guard.mjs';
import { startFor } from './data.js';

const plan = planFrom('Microneedling', [{ id: 'ret', day: 28 }], startFor(1)), code = makeCode('custom', plan, 1, { checkins: true, shelf: true, days: 30 });
const forge = (t, d) => { const b = t.slice(0, t.lastIndexOf('-')).replace('.r28', '.r' + d); return `${b}-${checkOf(b)}`; };
it('the old check could be worked out again by anyone; the seal cannot', async () => {
  expect(readCode(forge(code, 2)).custom.over.ret).toBe(2); // why the seal exists
  const s = await sealCode(code, await newKey()); expect((await openSeal(s)).state).toBe('ok'); expect((await openSeal(s.replace(code, forge(code, 2)))).state).toBe('broken');
});
it('any single changed character breaks it', async () => { const s = await sealCode(code, await newKey()); for (let i = 0; i < s.length; i += 3) { const x = s[i] === 'a' ? 'b' : 'a'; const t = s.slice(0, i) + x + s.slice(i + 1); const r = await openSeal(t); expect(r.state, i).not.toBe('ok'); } });
it('a phone opens only a whole, sealed plan', async () => {
  const { url, words } = await sealedPlan(plan, 'https://a.test'), t = new URL(url).searchParams.get('plan'), good = await planFromLink(t);
  expect(good.plan.over.ret).toBe(28); expect(good.plan.seal.words).toBe(words); expect(words.split(' · ').length).toBe(4); expect(good.other).toBe(false);
  expect((await planFromLink(t.replace(code.split('-')[0], forge(code, 2).split('-')[0]).slice(0, -4))).no).toBeTruthy();
  expect((await planFromLink(code)).no).toMatch(/no clinic seal/); expect((await planFromLink('')).no).toBeTruthy(); expect((await planFromLink('a~b~c')).no).toMatch(/changed/);
});
it('a plan with another seal than last time is not opened without asking', async () => { const { url } = await sealedPlan(plan, 'https://a.test'); expect((await planFromLink(new URL(url).searchParams.get('plan'), { pub: 'someone-else' })).other).toBe(true); });
it('the printed card carries the four words', () => { expect(cardHtml({ qrSvg: '', proc: 'x', lines: [], words: 'moon · oak' })).toContain('moon · oak'); });
it('a date the AI got wrong is replaced by the later one in the sheet and flagged, a right one stays', () => {
  const t = 'No retinol for 4 weeks. Avoid glycolic acid until day 21.', r = grounded([{ id: 'ret', day: 28 }, { id: 'aha', day: 14 }], t);
  expect(r[0].day).toBe(28); expect(r[1]).toMatchObject({ day: 21, read: 14 }); expect(grounded([{ id: 'ret', day: 21 }], 'Sin retinol tres semanas.')[0].day).toBe(21);
});
it('a fast second tap on a new button does not count; the same button does', () => { const a = { at: 0, x: 5, y: 5, what: 1, says: 'Send' }; expect(slipped(a, { ...a, at: 200, what: 2, says: 'Delete' })).toBe(true); expect(slipped(a, { ...a, at: 200 })).toBe(false); expect(slipped(a, { ...a, at: 900, what: 2 })).toBe(false); });
it('the guide moves only on what was really done', () => {
  const e = (kind, what = '', ms) => ({ kind, what, ms }); expect(progress([])).toEqual([false, false, false, false]);
  const all = [e('bottle', 'maya'), e('bottle', 'jordan'), e('bottle', 'samuel'), e('push'), e('push'), e('seal', 'broken'), e('lab', 'play'), e('ai', 'used', 900), e('ai', 'thrown', 700)];
  expect(progress(all)).toEqual([true, true, true, true]); expect(progress(all.slice(0, 2))[0]).toBe(false); expect(summary(all)).toMatchObject({ bottle: 3, pushes: 2, broken: 1, aiUsed: 1, aiThrown: 1, aiMs: 900 });
});
it('the secret check finds a key and a real email, and ignores examples', () => { expect(check('x = "gsk_' + 'a'.repeat(30) + '"').length).toBe(1); expect(check('write to ana' + '@gmail.com')).toEqual(['1: email of a real domain']); expect(check('a@example.com')).toEqual([]); });
