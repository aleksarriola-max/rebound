import { it, expect } from 'vitest';
import { CHECKINS, scoreFields, AI_RUN_2026_12_22, decode } from '../eval/checkin-heldout.js';
import { extract } from './engine.js';
import { repair } from './listen.js';
export const rulesRows = () => CHECKINS.map(([t, want]) => ({ want, got: extract(repair(t)) }));
export const aiRows = () => CHECKINS.map(([, want], i) => ({ want, got: decode(AI_RUN_2026_12_22[i]) }));
it('held-out check-ins: Workers AI vs the on-device rules', () => {
  const r = scoreFields(rulesRows()), a = scoreFields(aiRows());
  console.log('RULES', JSON.stringify(r), 'AI', JSON.stringify(a));
  aiRows().forEach((x, i) => { const bad = Object.keys(x.want).filter(k => (x.got[k] ?? null) !== x.want[k]); if (bad.length) console.log('AI miss', i, CHECKINS[i][0], bad.join(',')); });
  expect(a.fieldOk).toBeGreaterThan(r.fieldOk);
});
