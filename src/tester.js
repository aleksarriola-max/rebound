/* Silent test sessions with real people, kept on this device only. A session records which screens were opened,
   when the first decision was made, and three short answers. No names, no contact details, no photos. */
import { note } from './run.js';
const KEY = 'rebound-tests', LIVE = 'rebound-test-live';
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch (e) { return d; } };
const write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } };

export const activeTest = () => { const t = read(LIVE, null); return t && Number.isFinite(t.t0) && Array.isArray(t.ev) ? t : null; };
export function startTest(now = Date.now()) { const t = { t0: now, ev: [] }; write(LIVE, t); return t; }
export function logEvent(kind, what, now = Date.now()) {
  note(kind, what);
  const t = activeTest(); if (!t) return;
  const last = t.ev[t.ev.length - 1];
  if (kind === 'screen' && last && last.k === 'screen' && last.w === what) return;
  t.ev.push({ k: kind, w: String(what).slice(0, 30), s: Math.round((now - t.t0) / 1000) }); write(LIVE, t);
}
export function finishTest(answers, now = Date.now()) {
  const t = activeTest(); if (!t) return null;
  const first = t.ev.find(e => e.k === 'call' || e.k === 'room');
  const r = {
    at: new Date(now).toISOString().slice(0, 10), seconds: Math.round((now - t.t0) / 1000),
    firstDecisionSec: first ? first.s : null, screens: [...new Set(t.ev.filter(e => e.k === 'screen').map(e => e.w))],
    events: t.ev, answers: { sentence: String(answers.sentence || '').slice(0, 300), stuck: String(answers.stuck || '').slice(0, 300), wouldUse: ['yes', 'maybe', 'no'].includes(answers.wouldUse) ? answers.wouldUse : null },
  };
  write(KEY, [...loadTests(), r]); write(LIVE, null); return r;
}
export const loadTests = () => { const r = read(KEY, []); return Array.isArray(r) ? r.filter(x => x && x.answers && typeof x.answers.stuck === 'string' && Array.isArray(x.events) && Array.isArray(x.screens)) : []; };
export const cancelTest = () => write(LIVE, null);
export const clearTests = () => write(KEY, null);
export function summaryOf(rows) {
  const n = rows.length, wu = { yes: 0, maybe: 0, no: 0 };
  rows.forEach(r => { if (wu[r.answers.wouldUse] != null) wu[r.answers.wouldUse]++; });
  const dec = rows.map(r => r.firstDecisionSec).filter(x => x != null).sort((a, b) => a - b);
  return { n, madeTheCall: rows.filter(r => r.events.some(e => e.k === 'call')).length, medianFirstDecision: dec.length ? dec[Math.floor(dec.length / 2)] : null, wouldUse: wu, stuck: rows.filter(r => r.answers.stuck.trim()).length };
}
export const asText = rows => rows.map((r, i) => `Tester ${i + 1} · ${r.at} · ${r.seconds}s · first decision ${r.firstDecisionSec ?? '–'}s · screens: ${r.screens.join(' > ')}\n  In one sentence: ${r.answers.sentence || '–'}\n  Stuck: ${r.answers.stuck || '–'}\n  Would use it: ${r.answers.wouldUse || '–'}`).join('\n');
