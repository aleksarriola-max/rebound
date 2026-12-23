import React, { useState } from 'react';
import { remindersFor, icsOf } from '../reminders.js';
import { buddyText } from '../buddy.js';

/* Two things that keep a plan alive after the app is closed: dates in the phone's own calendar, and one person who knows. */
export default function Support({ c, S, copyText, toast }) {
  const [names, setNames] = useState(false), [checkin, setCheckin] = useState(true);
  const [lang, setLang] = useState((S.persona && S.persona.lang) || 'en'), [proc, setProc] = useState(false), [paused, setPaused] = useState(true);
  const list = remindersFor(c, S.day, { names, checkin }), msg = buddyText(c, S.day, { lang, proc, paused });
  const canShare = typeof navigator !== 'undefined' && !!navigator.share;
  const save = () => {
    const url = URL.createObjectURL(new Blob([icsOf(list, S.pid)], { type: 'text/calendar' })), a = document.createElement('a');
    a.href = url; a.download = 'rebound-reminders.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast('Calendar file ready. Open it to add the reminders.');
  };
  const send = async () => { if (canShare) { try { await navigator.share({ text: msg }); return; } catch (e) { if (e && e.name === 'AbortError') return; } } copyText(msg, 'Message copied. Paste it wherever you talk.'); };
  return (<>
    <section className="card" id="reminders"><p className="eyebrow">Reminders</p><h2>Put my dates in my calendar</h2>
      <p className="sub">Your phone reminds you, even with REBOUND closed. No account, nothing sent.</p>
      <div className="list">{list.filter(r => !r.id.startsWith('check')).map(r => <div className="row" key={r.id}><div className="t"><b>{r.title}</b><span>{c.fmt(r.day)} · day {r.day}</span></div></div>)}
        {checkin && list.some(r => r.id.startsWith('check')) && <div className="row"><div className="t"><b>Daily check-in, 8 pm</b><span>Until day 14</span></div></div>}</div>
      <div className="toggles"><label><input type="checkbox" checked={checkin} onChange={e => setCheckin(e.target.checked)} /> Daily check-in</label><label><input type="checkbox" checked={names} onChange={e => setNames(e.target.checked)} /> Show product and event names</label></div>
      <button className="cta" disabled={!list.length} onClick={save}>Add to my calendar</button>
      <p className="note">Names are hidden by default because calendars get shared and show on lock screens. If your clinic changes a date, delete these and add them again. Demo dates.</p></section>
    <section className="card"><p className="eyebrow">Someone who helps</p><h2>Tell one person I trust</h2>
      <p className="sub">You send it yourself. It never includes your ratings, photos, warning signs or questions.</p>
      <span className="seg2" role="group" aria-label="Message language">{[['en', 'EN'], ['es', 'ES'], ['fr', 'FR']].map(([k, l]) => <button key={k} aria-pressed={lang === k} onClick={() => setLang(k)}>{l}</button>)}</span>
      <div className="toggles"><label><input type="checkbox" checked={paused} onChange={e => setPaused(e.target.checked)} /> What I am skipping</label><label><input type="checkbox" checked={proc} onChange={e => setProc(e.target.checked)} /> Say which procedure</label></div>
      <pre className="sum">{msg}</pre>
      <button className="cta" onClick={send}>{canShare ? 'Send it' : 'Copy the message'}</button>
      <a className="cta sec" style={{ marginTop: 8 }} href={'https://wa.me/?text=' + encodeURIComponent(msg)} target="_blank" rel="noreferrer">Open in WhatsApp</a></section>
  </>);
}
