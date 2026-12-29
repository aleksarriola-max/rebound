import React, { useEffect, useState } from 'react';
import { FEEL, FLAGS, URGENT_FLAGS, saveQuick, undoQuick } from '../quick.js';
import useOnline from '../useOnline.js';

/* On a short laptop the next step sat under the fixed bar. After each answer, bring the next button up only if something hides it. */
const bringUp = id => setTimeout(() => { const e = document.getElementById(id); if (!e) return; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.bottom - 6); if (t && e.contains(t)) return; e.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, 60);
/* Three taps from the first screen: feel, warning signs, save. No photo, no typing, no connection needed. */
export default function QuickCheck({ c, S, up, onContact, toast, said, onMore }) {
  const day = S.day, saved = S.feelBy && S.feelBy[`${c.key()}|${day}`];
  const [feel, setFeel] = useState(said || null), [signs, setSigns] = useState(S.flags.length ? 'yes' : null), online = useOnline();
  useEffect(() => { if (said) setFeel(said); }, [said]);
  const now = S.flags.some(f => URGENT_FLAGS.includes(f)), flagged = S.flags.length > 0, worse = (saved || feel) === 'worse';
  const alert = (flagged || (saved && worse)) && (
    <div className="qc-alert" role="alert"><h3>{now ? 'Contact your clinic now' : 'Contact your clinic today'}</h3><p>{now ? 'This cannot wait for a reply. If nobody answers at once, call 911 or 112.' : flagged ? 'You ticked a warning sign.' : 'You said it feels worse than yesterday.'} REBOUND does not interpret it. A person should.</p><button className="cta" onClick={onContact}>Contact my clinic</button></div>);
  if (saved && !flagged) return (
    <section className="card qc" aria-label="Today's check-in">
      <p className="eyebrow">Day {day} · check-in saved</p>
      <h2>{saved === 'worse' ? 'Worse than yesterday' : saved === 'same' ? 'Same as yesterday' : 'Calmer than yesterday'}</h2>
      {alert}<div className="qc-links"><button className="linkbtn" onClick={() => { up(undoQuick(c, day)); setFeel(null); setSigns(null); }}>Change it</button>{onMore && <button className="linkbtn" onClick={onMore}>Add a photo or details</button>}</div>
    </section>);
  return (
    <section className="card qc" aria-label="Three-tap check-in">
      <p className="eyebrow">Day {day} · check-in in 3 taps</p>
      <h2 id="qc1">Compared with yesterday, my skin feels</h2>
      <div className="qc-row" role="group" aria-labelledby="qc1">{FEEL.map(([k, l]) => <button key={k} aria-pressed={feel === k} data-k={k} onClick={() => { setFeel(k); bringUp('qc-none'); }}>{l}</button>)}</div>
      <h2 id="qc2">Any warning sign? <small>Pain, heat or swelling that grows, oozing, fever, eyes, skin turning white, grey or purple</small></h2>
      <div className="qc-row two" role="group" aria-labelledby="qc2"><button id="qc-none" aria-pressed={signs === 'no'} onClick={() => { setSigns('no'); up({ flags: [] }); bringUp('qc-save'); }}>None</button><button aria-pressed={signs === 'yes'} data-k="worse" onClick={() => setSigns('yes')}>Yes, one of these</button></div>
      {signs === 'yes' && FLAGS.map(f => <label className="row qc-flag" key={f}><input type="checkbox" checked={S.flags.includes(f)} onChange={e => up({ flags: e.target.checked ? [...S.flags, f] : S.flags.filter(x => x !== f) })} /><span>{f}</span></label>)}
      {alert}
      <button id="qc-save" className="cta" disabled={!feel || !signs} onClick={() => { up(saveQuick(c, day, feel)); toast(online ? 'Saved' : 'Saved on this phone'); }}>Save</button>
      <p className="note">{online ? 'No photo needed. It stays on this phone.' : 'No connection. This still works and stays on this phone.'}</p>
      {onMore && <button className="linkbtn" onClick={onMore}>Say it out loud, or add a photo</button>}
    </section>);
}
