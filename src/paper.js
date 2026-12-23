/* From a clinic's aftercare sheet to a patient's plan. The clinician confirms every date; nothing is invented.
   The patient link holds only the demo base, day 1, what is shared and the confirmed pause days. */
import { PERS } from './data.js';
import { clinicKey, sealCode, wordsOf } from './seal.js';
import { makeCode } from './passcode.js';

const LABS = { ret: 'retinoid', aha: 'AHA', bha: 'BHA', bpo: 'benzoyl peroxide' };
export const baseOf = proc => (proc === 'Fractional laser' ? 'jordan' : proc === 'Chemical peel' ? 'samuel' : 'maya');
export const noUntil = (lab, d) => (d ? `No ${lab} until day ${d}.` : `No ${lab} until your clinic gives you the date.`);
export function planPersona({ base, over, proc }) {
  const B = PERS[base], lines = Object.entries(over).map(([k, d]) => noUntil(LABS[k], d));
  return { base, over, fields: { id: 'custom', name: 'You', fitz: '', proc: proc || B.proc, goal: 'your recovery', event: { day: 30, label: 'Follow-up visit' }, clinic: (lines.length ? lines : B.clinic.slice(0, 1)).concat(B.clinic.slice(1)) } };
}
/* A date the clinician typed: a whole number from 1 to 999. An empty or zero field is not a date. */
export const validDay = v => { const d = String(v ?? '').trim() === '' ? NaN : Number(v); return Number.isInteger(d) && d >= 1 && d <= 999; };
/* Products the sheet names that ended up with no date: the clinician is told, so silence is never taken for "no pause". */
const NAMED = { ret: /retin(?!al\b)|adapalen|tretino/, aha: /glycoli|glicoli|\bahas?\b/, bha: /\bbhas?\b|salicyli|salicili/, bpo: /benzo(?:yl|il)/ };
export function missingDates(text, items) {
  const t = String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  return Object.keys(NAMED).filter(k => NAMED[k].test(t) && !(items || []).some(x => x.id === k)).map(id => ({ id, lab: LABS[id] }));
}
export function planFrom(proc, items, start) {
  const over = {}; (items || []).forEach(x => { if (LABS[x.id] && validDay(x.day)) over[x.id] = +x.day; });
  const p = planPersona({ base: baseOf(proc), over });
  p.fields.proc = proc || p.fields.proc;
  if (start) p.start = start;
  return p;
}
/* Every character of the link is signed by the clinic's device. This is the only kind of plan a patient's phone opens. */
export async function sealedPlan(plan, origin) { const key = await clinicKey(), u = new URL(planUrl(plan, origin)); u.searchParams.set('plan', await sealCode(u.searchParams.get('plan'), key)); return { url: u.toString(), words: await wordsOf(key.pub) }; }
export const planUrl = (plan, origin = typeof location !== 'undefined' ? location.origin : 'https://rebound-8xg.pages.dev') =>
  `${origin}/?plan=${encodeURIComponent(makeCode('custom', plan, 1, { checkins: true, shelf: true, days: 30 }))}`;

/* Shrinks a photo in the browser before it is sent, so only a small JPEG travels. */
export function shrink(file, max = 1024) {
  return new Promise((ok, no) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); ok(cv.toDataURL('image/jpeg', 0.72)); };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('not an image')); };
    img.src = url;
  });
}
export async function readPhoto(dataUrl) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 25000);
  try {
    const r = await fetch('/api/sheet', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ image: dataUrl }), signal: ctl.signal });
    const d = await r.json(); if (!r.ok || !d.text) throw new Error(d.error || 'failed'); return d;
  } finally { clearTimeout(t); }
}
