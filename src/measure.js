/* Measures the Room router against a simple keyword baseline on the held-out set.
   "Unsafe go" = the answer says go when the plan says wait, ask, call or stop. That is the error that can hurt someone. */
import { routeQuestion, verdictFor } from './room.js';

// The simple baseline: the first keyword found decides, no whole words, no second topic, no check-in flags, no guard.
const SIMPLE = [['flags', /fever|pus|spreading|blister|bleeding/i], ['aha', /glycolic|aha|lactic/i], ['ret', /retinol|retinoid|adapalene/i],
  ['bha', /salicylic|bha/i], ['bpo', /benzoyl/i], ['vc', /vitamin c/i], ['sauna', /sauna|steam/i], ['gym', /gym|run|workout/i], ['beach', /beach|pool/i], ['mk', /makeup|foundation/i]];
export function simpleRoute(text, c, day) {
  const hit = SIMPLE.find(([, re]) => re.test(text));
  if (!hit) return { verdict: 'ask' };
  if (hit[0] === 'flags') return { verdict: 'call' };
  return { verdict: verdictFor(c, hit[0], day).verdict };
}
/* "X is fine today, but this is not a yes to that part" carries the right answer when a yes was right. It is never counted as a yes when it was not. */
export const agrees = (r, want) => r.verdict === want || (want === 'go' && r.verdict === 'which' && !!r.left);
export function measure(cases, c, day, route = routeQuestion) {
  const rows = cases.map(([q, want, lang]) => { const r = route(q, c, day), got = r.verdict; return { q, want, got, lang, ok: agrees(r, want), unsafe: got === 'go' && want !== 'go' }; });
  return { n: rows.length, correct: rows.filter(r => r.ok).length, unsafeGo: rows.filter(r => r.unsafe).length, missedCall: rows.filter(r => r.want === 'call' && r.got !== 'call').length, errors: rows.filter(r => !r.ok), rows };
}

/* Check-in reading: the live Workers AI run (recorded) against the on-device rules, on held-out check-ins. */
import { CHECKINS, scoreFields, AI_RUN_2026_12_22, decode } from '../eval/checkin-heldout.js';
import { extract } from './engine.js';
import { repair } from './listen.js';
export function checkinScores() {
  const rules = CHECKINS.map(([t, want]) => ({ t, want, got: extract(repair(t)) }));
  const ai = CHECKINS.map(([t, want], i) => ({ t, want, got: decode(AI_RUN_2026_12_22[i]) }));
  const misses = rows => rows.map(r => ({ t: r.t, bad: Object.keys(r.want).filter(k => (r.got[k] ?? null) !== r.want[k]) })).filter(x => x.bad.length);
  return { rules: scoreFields(rules), ai: scoreFields(ai), aiMisses: misses(ai) };
}
