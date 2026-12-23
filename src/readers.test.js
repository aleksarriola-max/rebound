import { it, expect } from 'vitest';
import { sheets, grade } from '../nvidia/sheets.mjs';
import { LLAMA, GPT_OSS, items } from '../nvidia/readers.js';
import { settle, parseClinic } from './engine.js';
const S = sheets(), early = r => r.map((x, i) => (grade(S[i].want, x).early.length ? i : -1)).filter(i => i >= 0), clean = x => x.filter(y => y.day !== '');
it('two AI readers make the same early mistake; the check on the text stops it', () => {
  const a = items(LLAMA), b = items(GPT_OSS), ea = early(a), eb = early(b); expect([ea.length, eb.length, ea.filter(i => eb.includes(i)).length]).toEqual([18, 17, 17]);
  const done = a.map((x, i) => clean(settle(x, S[i].t))), left = early(done);
  console.log('after code', left.map(i => S[i].kind + ' | ' + S[i].t + ' | ' + JSON.stringify(settle(a[i], S[i].t)))); const lost = done.filter((x, i) => !grade(S[i].want, a[i]).early.length && !grade(S[i].want, x).exact).length; console.log('left', left.length, 'good reading blanked', lost, 'exact', done.filter((x, i) => grade(S[i].want, x).exact).length);
  const rules = S.map(s => clean(settle(parseClinic(s.t), s.t))); console.log('rules only: early', early(rules).length, 'exact', rules.filter((x, i) => grade(S[i].want, x).exact).length);
  early(rules).forEach(i => console.log('RULE', S[i].kind, '|', S[i].t, '|', JSON.stringify(rules[i].map(y => y.id + y.day)), JSON.stringify(S[i].want)));
});
