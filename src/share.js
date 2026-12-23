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
