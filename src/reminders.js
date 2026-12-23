/* Reminders without an app store or push permission: a calendar file any phone can open, made on the device.
   Titles are discreet by default, because calendars get shared and show on lock screens. */
import { BASE } from './data.js';
const pad = n => String(n).padStart(2, '0');
const dateOf = d => { const x = new Date(BASE); x.setDate(x.getDate() + d); return `${x.getFullYear()}${pad(x.getMonth() + 1)}${pad(x.getDate())}`; };
const esc = t => String(t).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n');
/* Lines over 75 bytes are folded, as the calendar format asks. */
const fold = l => { const b = [...l]; let out = '', n = 0; for (const ch of b) { const k = new TextEncoder().encode(ch).length; if (n + k > 73) { out += '\r\n '; n = 1; } out += ch; n += k; } return out; };
const nameOf = p => p.name.replace(/\s*\(.*\)$/, '');

export function remindersFor(c, day, { names = false, checkin = true } = {}) {
  const out = [], by = {};
  c.SHELF.filter(p => !p.ask && p.from > day).forEach(p => (by[p.from] = by[p.from] || []).push(p));
  for (const d of Object.keys(by).map(Number).sort((a, b) => a - b))
    out.push({ id: 'back-' + d, day: d, time: '1900', title: names ? `Your plan's date for: ${by[d].map(nameOf).join(', ')}` : 'REBOUND: your plan changes today', note: 'Open REBOUND before you use anything new. If you ticked a warning sign or your clinic gave you a new date, that comes first.' });
  if (checkin) for (let d = day + 1; d <= 14; d++) out.push({ id: 'check-' + d, day: d, time: '2000', title: 'REBOUND: 30-second check-in', note: 'Say how today went.' });
  if (c.EVENT.day > day) out.push({ id: 'event', day: c.EVENT.day, time: '0900', title: names ? c.EVENT.label : 'REBOUND: your date', note: 'The date you were getting ready for.' });
  return out.sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));
}
export function icsOf(list, uid = 'demo') {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//REBOUND//Recovery reminders demo//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const r of list) L.push('BEGIN:VEVENT', `UID:${uid}-${r.id}@rebound-8xg.pages.dev`, 'DTSTAMP:20261202T000000Z', `DTSTART:${dateOf(r.day)}T${r.time}00`, 'DURATION:PT10M', `SUMMARY:${esc(r.title)}`, `DESCRIPTION:${esc(r.note)}`, 'CLASS:PRIVATE', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(r.title)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}
