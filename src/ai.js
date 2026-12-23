import { extract, parseClinic, datesIn } from './engine.js';
import { repair } from './listen.js';

/* Ask Workers AI to read text into fields. If it is unavailable (offline, local dev, error),
   fall back to the on-device rules so the flow never breaks. src says which one read it. */
async function call(mode, text) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch('/api/extract', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mode, text }), signal: ctl.signal });
    const d = await r.json();
    if (!r.ok || !d.result) throw new Error(d.error || 'failed');
    return d.result;
  } finally { clearTimeout(t); }
}
export async function readCheckin(text) {
  const t = repair(text);
  try { return { ...(await call('checkin', t)), src: 'ai' }; } catch { return { ...extract(t), src: 'rules' }; }
}
/* The AI may only point at dates that are written in the sheet. One it made up is blanked and the clinician is told.
   Same rule as in our project Outsette: the model reads, and code keeps only what is really in the text. */
export function grounded(items, text) {
  const has = new Set(datesIn(String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()).map(d => d.day));
  return items.map(x => (has.has(x.day) ? x : { ...x, day: '', lost: x.day }));
}
export async function readClinic(text) {
  try { return { items: grounded((await call('clinic', text)).items, text), src: 'ai' }; } catch { return { items: parseClinic(text), src: 'rules' }; }
}
export const SRC_LABEL = { ai: 'Read by Workers AI · you confirm each item', rules: 'Read by on-device rules (AI not reachable) · you confirm each item' };
