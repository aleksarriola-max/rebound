/* One count, only with a yes, only for a person's own plan (never the demo people). Warning signs, emergencies, pregnancy and
   accidental use are never counted, not even as a number. */
const TOPICS = ['ret', 'aha', 'bha', 'bpo', 'vc', 'nia', 'mk', 'gym', 'beach', 'spf', 'scr', 'clay', 'normal'];
export function countOf(S, c, r) {
  if (!S.share || S.pid !== 'custom' || !r || !['go', 'wait', 'ask'].includes(r.verdict) || ['preg', 'slip'].includes(r.special) || r.topic === 'flags' || (S.flags && S.flags.length)) return null;
  const t = r.topic || r.special || 'none';
  return { topic: TOPICS.includes(t) ? t : t === 'none' ? 'none' : 'other', verdict: r.verdict, proc: c.P.proc };
}
export function shareCount(S, c, r, fetcher = typeof fetch !== 'undefined' ? fetch : null) {
  const b = countOf(S, c, r); if (!b || !fetcher) return false;
  try { Promise.resolve(fetcher('/api/count', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) })).catch(() => {}); } catch (e) { /* offline */ }
  return true;
}

/* "Something got in my way": one tap in the check-in. Counted for the Lab only with a yes, once per problem and phase. */
import { PROC, phaseIdx } from './lab.js';
const SK = { I: 0, II: 0, III: 1, IV: 1, V: 2, VI: 2 };
export function metOf(S, c, f) {
  const p = PROC.indexOf(c.P.proc), s = SK[c.P.fitz];
  if (!S.share || S.pid !== 'custom' || p < 0 || s === undefined || (S.flags && S.flags.length)) return null;
  return { f, h: phaseIdx(S.day), p, s };
}
const post = (b, fetcher) => fetcher('/api/lab', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.json()).then(d => (Number.isInteger(d.w) ? d.w : null)).catch(() => null);
/* Everyone who says yes is counted once at the start, with or without a problem: otherwise the rates would be wrong. */
export async function shareStart(S, c, fetcher = typeof fetch !== 'undefined' ? fetch : null) { const m = metOf(S, c, 'greasy'); return m && fetcher ? post({ kind: 'start', p: m.p, s: m.s }, fetcher) : null; }
export function shareMet(S, c, f, week, fetcher = typeof fetch !== 'undefined' ? fetch : null) { const m = metOf(S, c, f); if (!m || !fetcher || !Number.isInteger(week)) return false; post({ kind: 'met', ...m, w: week }, fetcher); return true; }
