import { expect, it, vi } from 'vitest';
import { readFileSync } from 'fs';
import { measure } from '../eval/duet/measure.js';
import { parse, app } from '../eval/duet/run.js';
import { raises, triageOf } from './triage.js';
import { langOf } from './room.js';
import { secondEar } from './safety.js';
const csv = readFileSync('eval/duet/casos.csv', 'utf8'), ear = JSON.parse(readFileSync('eval/duet/ear-2026-12-25.json', 'utf8')), M = measure(csv, ear);
/* Synthetic cases with labels made from the same rules. These tests keep the safety net from shrinking; they validate nothing clinical. */
it('every one of the 27 escalations in the set reaches a person, and none gets a bare go', () => {
  expect([M.set.rules, M.set.both, M.set.need]).toEqual([27, 27, 27]);
  expect([M.set.nowRules, M.set.now]).toEqual([4, 4]);
  expect(M.rows.filter(r => r.want !== 'none' && r.v === 'go')).toEqual([]);
});
it('skin type is not an input: the same words get the same answer for all six', () => {
  for (const r of parse(csv)) expect(new Set(['I', 'II', 'III', 'IV', 'V', 'VI'].map(t => app(r.sintomas_reportados_paciente, r, t))).size, r.id).toBe(1);
});
it('the numbers in the report are the numbers of the code', () => { const { rows, ...n } = M; expect(n).toMatchSnapshot(); });
it('the second ear can raise and never lower', () => {
  expect(raises('clinic', 'go')).toBe(true); expect(raises('now', 'call')).toBe(true);
  expect(raises('clinic', 'call')).toBe(false); expect(raises('clinic', 'emergency')).toBe(false); expect(raises(null, 'go')).toBe(false); expect(raises('now', 'crisis')).toBe(false);
});
it('the second ear is told the procedure and the day, and nothing about who is asking', async () => {
  const f = vi.fn(async () => ({ ok: true, json: async () => ({ level: 'clinic' }) }));
  expect(await secondEar('something odd on my cheek', { proc: 'Injectable', day: 1 }, f)).toBe('clinic');
  expect(Object.keys(JSON.parse(f.mock.calls[0][1].body)).sort()).toEqual(['day', 'proc', 'text']);
});
it('three signs the second ear heard too low on the live run are now rules', () => {
  for (const t of ['veo como manchas negras en un ojo', 'me llene de ronchas hasta en la espalda']) expect(triageOf(t, { day: 1 }), t).toBe('now');
  expect(triageOf('se ve como pañito en los cachetes', { day: 13 })).toBe('soon');
  expect(triageOf('there are dark spots under my eyes', { day: 2 })).toBe(null);
});
it('filler signs change with the procedure; a denied sign stays denied', () => {
  expect(triageOf('se me puso blanca la piel y me duele muchisimo', { proc: 'Injectable', day: 0 })).toBe('now');
  expect(triageOf('no fever, no pus, just a little pink', { proc: 'Microneedling', day: 2 })).toBe(null);
});
it('a Spanish sentence with no accent is answered in Spanish', () => expect(langOf('mis cachetes parecen un mapa')).toBe('es'));
it('when it does not understand, one tap on yes sends the person to the clinic, in all three languages', () => {
  const r0 = parse(csv)[0];
  for (const q of ['There is something new on my skin and I am worried', 'Tengo algo nuevo en la piel y estoy preocupada', "J'ai quelque chose de nouveau sur la peau et je suis inquiète"]) expect(app(q, r0, 'V'), q).toBe('call');
});
