/* What really ran in this visit. Kept in memory only, never stored or sent. The judge's guide reads it. */
import { useSyncExternalStore } from 'react';
let ev = []; const subs = new Set();
export function note(kind, what = '', ms = null) { ev = [...ev.slice(-400), { kind, what: String(what), ms }]; subs.forEach(f => f()); }
export const clearRun = () => { ev = []; subs.forEach(f => f()); };
export const events = () => ev;
export const useRun = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f); }, events, events);
const n = (e, k, w) => e.filter(x => x.kind === k && (w === undefined || x.what === w)).length;
export const middle = l => { const s = l.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null; };
export const progress = e => [new Set(e.filter(x => x.kind === 'bottle').map(x => x.what)).size >= 3, n(e, 'push') >= 2, n(e, 'seal', 'broken') >= 1, n(e, 'lab') >= 1];
export const summary = e => ({ bottle: n(e, 'bottle'), answers: n(e, 'talk'), pushes: n(e, 'push'), sealed: n(e, 'seal', 'ok'), broken: n(e, 'seal', 'broken'), aiUsed: n(e, 'ai', 'used'), aiThrown: n(e, 'ai', 'thrown'), aiMs: middle(e.filter(x => x.kind === 'ai').map(x => x.ms)), ideas: n(e, 'idea') });
