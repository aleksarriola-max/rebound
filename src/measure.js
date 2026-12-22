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
export function measure(cases, c, day, route = routeQuestion) {
  const rows = cases.map(([q, want, lang]) => { const got = route(q, c, day).verdict; return { q, want, got, lang, ok: got === want, unsafe: got === 'go' && want !== 'go' }; });
  return { n: rows.length, correct: rows.filter(r => r.ok).length, unsafeGo: rows.filter(r => r.unsafe).length, missedCall: rows.filter(r => r.want === 'call' && r.got !== 'call').length, errors: rows.filter(r => !r.ok), rows };
}
