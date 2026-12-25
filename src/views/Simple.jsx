import React from 'react';
import { checkText, ctxFor } from '../guards.js';

/* The whole plan for tonight in three lines and large text. Same rules, same dates, fewer words. */
const nameOf = p => p.name.replace(/\s*\(.*\)$/, '');
const PLAIN = { ret: 'Retinol and retinoids', aha: 'Glycolic and similar acids', bha: 'Salicylic acid', scr: 'Scrubs' };
const plain = p => PLAIN[p.id] || p.cls.split(' (')[0];
export function simpleLines(c, day) {
  const slot = c.routine(day, 'PM').map(nameOf), am = c.routine(day, 'AM').some(p => p.id === 'spf');
  const stop = c.SHELF.filter(p => !p.ask && p.from > day).sort((a, b) => a.from - b.from);
  return { use: slot, skip: [...stop.map(plain), ...c.SHELF.filter(p => p.ask).map(p => p.cls.split(' (')[0] + ' (ask your clinic first)')], next: stop[0] ? { day: stop[0].from, names: stop.filter(p => p.from === stop[0].from).map(nameOf) } : null, spf: am };
}
export default function Simple({ c, S, up, go, rev, checked, onContact }) {
  const day = S.day, L = simpleLines(c, day), call = rev || S.flags.length > 0;
  const skip = [...new Set(L.skip)], ok = checkText(`Leave closed: ${skip.join(', ')}.`, ctxFor(c, day)).ok;
  return (
    <section className="card simple">
      <p className="eyebrow">Day {day} · tonight</p>
      {call ? <><h2>Contact your clinic today</h2><p>{rev ? 'Your trend changed direction.' : 'You ticked a warning sign.'} Your summary is ready.</p><button className="cta" onClick={onContact || (() => go('checkin'))}>Contact my clinic</button></>
        : <ol>
          <li><b>Use, in this order</b><span>{L.use.join(', then ')}</span></li>
          <li><b>Leave closed</b><span>{ok && skip.length ? skip.join(', ') : 'Nothing is paused'}</span></li>
          <li><b>Tomorrow morning</b><span>{L.spf ? 'Sunscreen SPF 50, and again every 2 hours outdoors' : 'Your morning routine'}</span></li>
        </ol>}
      {!call && <button className="cta" onClick={() => go(checked ? 'talk' : 'checkin')}>{checked ? 'Ask a question' : 'Say how today went'}</button>}
      {!call && L.next && <p className="sub">Next change: day {L.next.day} ({c.fmt(L.next.day)}), {L.next.names.join(', ')}.</p>}
      <button className="linkbtn" onClick={() => up({ simple: false })}>Show everything</button>
    </section>
  );
}
