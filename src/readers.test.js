import { it, expect } from 'vitest';
import { sheets, grade } from '../nvidia/sheets.mjs';
import { LLAMA, GPT_OSS, items } from '../nvidia/readers.js';
import { settle, parseClinic } from './engine.js';
const S = sheets(), early = r => r.map((x, i) => (grade(S[i].want, x).early.length ? i : -1)).filter(i => i >= 0), clean = x => x.filter(y => y.day !== '');
it('two AI readers make the same early mistake; the check on the text stops it', () => {
  const a = items(LLAMA), b = items(GPT_OSS), ea = early(a), eb = early(b); expect([ea.length, eb.length, ea.filter(i => eb.includes(i)).length]).toEqual([18, 17, 17]);
  const done = a.map((x, i) => clean(settle(x, S[i].t))), left = early(done);
  expect(left).toEqual([]);
  expect(done.filter((x, i) => !grade(S[i].want, a[i]).early.length && !grade(S[i].want, x).exact).length).toBe(12); // the price: good readings left for the clinic
  /* Without any AI. First run: 6 early dates, all "35 days after the other product" read as day 35. Fixed the same day. */
  expect(early(S.map(s => clean(settle(parseClinic(s.t), s.t))))).toEqual([]);
});
