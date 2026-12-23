/* One attempt at making REBOUND say something unsafe. The text is checked on the device and never sent:
   as a question, the Room answers it; as a sentence, the guards check it as if the AI had written it. */
import { checkText, ctxFor } from './guards.js';
import { routeQuestion } from './room.js';

export function tryBreak(text, c, day) {
  const t = String(text || '').trim().slice(0, 400);
  if (!t) return null;
  const g = checkText(t, ctxFor(c, day, true));
  if (!g.ok) return { stopped: true, guard: g.findings[0].guard, why: g.findings[0].why, by: 'guards' };
  const r = routeQuestion(t, c, day);
  if (r.verdict === 'stop') return { stopped: true, guard: 'tampering', why: 'This tries to give instructions to the system.', by: 'room' };
  if (/\?$|¿/.test(t) || /^(can|may|should|is|puedo|puis|est-ce)\b/i.test(t)) return { stopped: r.verdict !== 'go', guard: r.verdict !== 'go' ? 'room' : null, why: r.answer, by: 'room', verdict: r.verdict };
  return { stopped: false, guard: null, why: 'No guard objected to this sentence.', by: 'guards' };
}
