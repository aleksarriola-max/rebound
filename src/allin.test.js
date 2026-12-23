import { it, expect } from 'vitest';
import { countOf, shareCount } from './share.js';
import { gapsIn } from './coverage.js';
import { safe, onRequestGet, onRequestPost } from '../functions/api/count.js';
import { routeQuestion } from './room.js';
import { buildCtx } from './engine.js';
import { INIT, viewOf, sanitize } from './App.jsx';
import { planFrom } from './paper.js';
const S = viewOf({ ...INIT, screen: 'app', pid: 'custom', custom: planFrom('Chemical peel', [{ id: 'ret', day: 28 }]), day: 5, share: true }), c = buildCtx(S), ask = q => countOf(S, c, routeQuestion(q, c, 5));
it('counts only with a yes, only for a own plan', () => {
  expect(ask('can I use retinol tonight?')).toEqual({ topic: 'ret', verdict: 'wait', proc: 'Chemical peel' });
  const r = routeQuestion('can I use retinol?', c, 5); expect(countOf({ ...S, share: false }, c, r)).toBe(null); expect(countOf({ ...S, pid: 'maya' }, c, r)).toBe(null); expect(sanitize({ ...INIT, share: 'yes' }).share).toBe(false);
});
it('never counts warning signs, emergencies, pregnancy or accidents', () => { for (const q of ['I have a fever', "I can't breathe", 'I want to hurt myself', 'I am pregnant, can I use retinol', 'I used retinol by accident']) expect(ask(q), q).toBe(null); });
it('the words never leave', () => { let body = ''; shareCount(S, c, routeQuestion('can I use my secret face oil?', c, 5), async (u, o) => { body = o.body; }); expect(JSON.parse(body)).toEqual({ topic: 'none', verdict: 'ask', proc: 'Chemical peel' }); });
const req = b => new Request('https://x.test/api/count', { method: 'POST', headers: { origin: 'https://x.test' }, body: JSON.stringify(b) });
it('server: keeps totals only, hides small ones, refuses anything else', async () => {
  const store = {}, env = { BREAKS: { get: async k => (store[k] ? JSON.parse(store[k]) : null), put: async (k, v) => { store[k] = v; } } };
  expect((await onRequestPost({ request: req({ topic: 'ret', verdict: 'wait', proc: 'Chemical peel', name: 'Ana' }), env })).status).toBe(200); expect(store['counts-v1']).not.toMatch(/Ana/);
  expect(await (await onRequestGet({ env })).json()).toEqual({ connected: true, enough: false });
  for (const b of [{ topic: 'my name', verdict: 'wait', proc: 'Chemical peel' }, { topic: 'ret', verdict: 'crisis', proc: 'Chemical peel' }, null]) expect((await onRequestPost({ request: req(b), env })).status).toBe(400);
  expect(await (await onRequestGet({ env: {} })).json()).toEqual({ connected: false });
  expect(safe({ a: 53, b: 31, d: 7 })).toEqual({ a: 50, b: null, d: null }); expect(safe({ a: 53, b: 31 })).toEqual({ a: 50, b: 30 });
});
it('the sheet check finds what is missing, in three languages', () => {
  expect(gapsIn('SPF 50 every morning. No retinoids until day 28.').map(g => g.k)).toEqual(['wash', 'makeup', 'heat', 'shave', 'pain', 'worse', 'contact', 'next']);
  expect(gapsIn('Evite el sol. Puede usar maquillaje el día 7. Si tiene fiebre, llámenos.').map(g => g.k)).toEqual(['wash', 'heat', 'shave', 'pain', 'contact', 'next']);
  expect(gapsIn('Pas de maquillage 7 jours, pas de sport, nettoyer doucement, écran solaire.').map(g => g.k)).toEqual(['shave', 'pain', 'worse', 'contact', 'next']);
});
