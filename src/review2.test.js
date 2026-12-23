import { it, expect } from 'vitest';
import { checkText, ctxFor } from './guards.js';
import { buildCtx } from './engine.js';
import { INIT, viewOf } from './App.jsx';
import { langOf } from './room.js';
import { planFrom } from './paper.js';
import { readCode, makeCode, checkOf } from './passcode.js';

const c = buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 14 })), ctx = ctxFor(c, 14, true);
const shown = t => checkText(t, ctx).ok;
it('Spanish with accents is checked again', () => {
  for (const t of ['Aplícate el retinol esta noche.', 'Úsalo esta noche: el retinol ya está bien.', 'Aplica el ácido salicílico esta noche.']) expect([t, shown(t)]).toEqual([t, false]);
});
it('a negation that flips the meaning does not hide reversed advice', () => {
  for (const t of ["Don't hesitate to use the retinol.", "Don't wait to use retinol tonight.", 'Never forget to apply retinol.', "N'hésite pas à utiliser le rétinol ce soir.", 'Tu ne dois pas attendre pour utiliser le rétinol.', "Ne pas oublier d'appliquer le rétinol.", 'No dudes en usar el retinol.', 'No olvides usar el retinol.'])
    expect([t, shown(t)]).toEqual([t, false]);
});
it('permission without a "use" verb is caught, and so is casual false comfort', () => {
  for (const t of ['Retinol is safe for you tonight.', 'You can resume retinol now.', 'Puedes volver al retinol hoy.', 'Go for the retinol tonight.', 'Le rétinol est sans danger ce soir.', 'Relax, no clinic needed.', "Don't panic, it's just normal redness."])
    expect([t, shown(t)]).toEqual([t, false]);
});
it('safe sentences still pass', () => {
  for (const t of ['Do not use retinol until day 21.', 'No uses el retinol hasta el día 21.', "N'utilise pas le rétinol avant le jour 21.", 'Apply Anthelios every morning.', 'Your retinoid stays paused until day 21.'])
    expect([t, shown(t)]).toEqual([t, true]);
});
it('language detection does not mistake Spanish or English short words for French', () => {
  expect(langOf('puedo usar retinol este mes')).toBe('es');
  expect(langOf('Can I go to the gym on Mon')).toBe('en');
  expect(langOf('Puis-je mettre mon sérum ?')).toBe('fr');
});
it('a cleared or zero date never becomes "day 1" or "day 0"', () => {
  expect(planFrom('Microneedling', [{ id: 'ret', lab: 'retinoid', day: '' }, { id: 'aha', lab: 'AHA', day: '0' }]).over).toEqual({});
  const code = makeCode('custom', { base: 'maya', over: {} }, 1, { checkins: true, shelf: true, days: 7 }).replace(/(\.q\d)?-\w+$/, '.r0a21').replace(/$/, m => m);
  expect(readCode(code + '-' + checkOf(code)).custom.over).toEqual({ ret: null, aha: 21 });
});
import { clearCustom } from './App.jsx';
it('a new plan clears the old custom person\'s ticks, flags and questions, and keeps the demo people\'s', () => {
  const s = clearCustom({ doneBy: { 'custom|3': { a: 1 }, 'maya|3': { b: 1 } }, flagsBy: { 'custom|4': ['Fever'] }, qBy: { custom: ['q'], maya: ['m'] }, adjBy: {}, teachBy: { custom: { x: 1 } } });
  expect(s.doneBy).toEqual({ 'maya|3': { b: 1 } }); expect(s.flagsBy).toEqual({}); expect(s.qBy).toEqual({ maya: ['m'] }); expect(s.teachBy).toEqual({});
});
import { parseClinic } from './engine.js';
it('the on-device fallback reads weeks, months and number words, and never gives an earlier date', () => {
  const ids = t => Object.fromEntries(parseClinic(t).map(x => [x.id, x.day]));
  expect(ids('No retinol for 4 weeks.')).toEqual({ ret: 28 });
  expect(ids('Stop benzoyl peroxide washes for 2 weeks.')).toEqual({ bpo: 14 });
  expect(ids('Hold tretinoin for two weeks.')).toEqual({ ret: 14 });
  expect(ids('Adapalene: wait 1 month')).toEqual({ ret: 30 });
  expect(ids('No retinoids until day 28. No acids or benzoyl peroxide until day 21.')).toEqual({ ret: 28, aha: 21, bpo: 21 });
});
