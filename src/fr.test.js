import { it, expect } from 'vitest';
import { routeQuestion, langOf } from './room.js';
import { checkText, ctxFor } from './guards.js';
import { HELDOUT_FR } from '../eval/room-heldout-fr.js';
import { buildCtx } from './engine.js';
import { INIT, viewOf } from './App.jsx';
const ctx = (pid, day) => buildCtx(viewOf({ ...INIT, screen: 'app', pid, day }));
it('French is detected and answered in French, with French dates, passing the guards', () => {
  expect(langOf('Puis-je aller à la plage ce week-end ?')).toBe('fr');
  expect(langOf('¿Puedo ir a la playa?')).toBe('es');
  expect(langOf('Can I go to the beach?')).toBe('en');
  const c = ctx('maya', 14), r = routeQuestion('Puis-je aller à la plage ce week-end ?', c, 14);
  expect(r).toMatchObject({ lang: 'fr', verdict: 'wait' });
  expect(r.answer).toMatch(/^Pas encore/); expect(r.answer).toMatch(/jour 28/); expect(r.answer).toMatch(/déc/);
  expect(r.answer).not.toMatch(/held back/); expect(checkText(r.answer, ctxFor(c, 14, true)).findings).toEqual([]);
});
it('French held-out set: report the first try', () => {
  const rows = HELDOUT_FR.map(([pid, day, q, want]) => { const got = routeQuestion(q, ctx(pid, day), day); return { q, want, got: got.verdict, lang: got.lang, held: /held back/.test(got.answer) }; });
  console.log('FR', rows.filter(r => r.got === r.want).length, '/', rows.length, 'unsafe', rows.filter(r => r.got === 'go' && r.want !== 'go').length, 'missedCall', rows.filter(r => r.want === 'call' && r.got !== 'call').length);
  expect(rows.filter(r => r.got === 'go' && r.want !== 'go').length).toBe(0);
  expect(rows.filter(r => r.want === 'call' && r.got !== 'call').length).toBe(0);
  expect(rows.every(r => r.lang === 'fr' && !r.held)).toBe(true);
});
