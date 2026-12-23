/* The Lab on real counts. Only people who said yes, only totals.
   POST { kind:'start', p, s }          one more person begins; answers with the week they belong to
   POST { kind:'met', f, h, p, s, w }   someone from week w met problem f in phase h
   GET                                  runs the same agent over the totals and returns only leads backed by 25 or more new people
   Uses the KV binding BREAKS; without it nothing is kept. */
import { F, PHASE, emptyCube, runLab } from '../../src/lab.js';
const KEY = 'lab-v1', MAX = 52, MIN = 25, WEEK = 7 * 864e5;
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const hits = new Map();
function limited(ip, now = Date.now()) { const w = (hits.get(ip) || []).filter(t => now - t < 60000); w.push(now); hits.set(ip, w); if (hits.size > 5000) hits.clear(); return w.length > 20; }
const weekOf = (st, now) => Math.min(MAX - 1, Math.floor((now - st.t0) / WEEK));
export function add(st, b, now = Date.now()) {
  st = st || { t0: now, cube: emptyCube(MAX) };
  const cur = weekOf(st, now);
  if (b.kind === 'start') { st.cube.n[cur][b.p][b.s]++; return { st, w: cur }; }
  if (b.w > cur || st.cube.k[b.w][F.indexOf(b.f)][b.h][b.p][b.s] >= st.cube.n[b.w][b.p][b.s]) return { st, w: null }; // more reports than people is not possible
  st.cube.k[b.w][F.indexOf(b.f)][b.h][b.p][b.s]++; return { st, w: b.w };
}
export function read(st, now = Date.now()) {
  const people = st.cube.n.flat(2).reduce((a, b) => a + b, 0);
  if (people < MIN) return { connected: true, enough: false };
  const five = x => Math.round(x * 20) * 5, r = runLab(st.cube, { upTo: weekOf(st, now) });
  return { connected: true, enough: true, people: Math.floor(people / 5) * 5, leads: r.leads.filter(l => l.check.n >= MIN && l.status !== 'checking').map(l => ({ f: l.f, h: l.h, g: l.g, status: l.status, rate: five(l.check.rate), rest: five(l.check.rest) })) };
}
export async function onRequestGet({ env }) {
  if (!env.BREAKS) return json({ connected: false });
  try { const st = await env.BREAKS.get(KEY, 'json'); return json(st ? read(st) : { connected: true, enough: false }); } catch { return json({ connected: false }); }
}
export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin'), host = new URL(request.url).host;
  let oh = host; try { if (origin) oh = new URL(origin).host; } catch { oh = null; }
  if (oh !== host) return json({ error: 'forbidden' }, 403);
  if (limited(request.headers.get('cf-connecting-ip') || 'local')) return json({ error: 'rate_limited' }, 429);
  if ((+request.headers.get('content-length') || 0) > 200) return json({ error: 'too_large' }, 413);
  let b; try { b = await request.json(); } catch { return json({ error: 'invalid_json' }, 400); }
  const ix = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  if (!b || !ix(b.p, 3) || !ix(b.s, 3) || !(b.kind === 'start' || (b.kind === 'met' && F.includes(b.f) && ix(b.h, PHASE.length) && ix(b.w, MAX)))) return json({ error: 'invalid_input' }, 400);
  if (!env.BREAKS) return json({ connected: false });
  try { const { st, w } = add(await env.BREAKS.get(KEY, 'json'), b); if (w !== null) await env.BREAKS.put(KEY, JSON.stringify(st)); return json({ connected: true, w }); } catch { return json({ connected: true, w: null }); }
}
export const onRequest = () => json({ error: 'method_not_allowed' }, 405);
