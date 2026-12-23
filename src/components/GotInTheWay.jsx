import React, { useEffect } from 'react';
import { FRICTIONS, phaseIdx } from '../lab.js';
import { shareMet, shareStart } from '../share.js';
/* One tap, no typing. It never changes the plan. */
export default function GotInTheWay({ c, S, up, go }) {
  const pk = c.key(), h = phaseIdx(S.day), met = (S.metBy && S.metBy[pk]) || {}, on = f => met[f + h];
  useEffect(() => { if (!S.share || S.pid !== 'custom' || Number.isInteger(S.labWeek)) return; let live = true; shareStart(S, c).then(w => { if (live && w !== null) up({ labWeek: w }); }); return () => { live = false; }; }, [S.share, S.pid]);
  const tap = f => { const was = on(f); up(s => ({ metBy: { ...(s.metBy || {}), [pk]: { ...met, [f + h]: !was } } })); if (!was && met[f + h] === undefined) shareMet(S, c, f, S.labWeek); };
  return (
    <section className="card"><h2>Did anything get in your way?</h2>
      <p className="sub">Tap what fits. It does not change your plan.</p>
      <div className="chips">{Object.entries(FRICTIONS).map(([f, l]) => <button key={f} aria-pressed={!!on(f)} onClick={() => tap(f)}>{l}</button>)}</div>
      {S.pid === 'custom' && <label className="row" style={{ alignItems: 'center', cursor: 'pointer' }}><input type="checkbox" checked={!!S.share} onChange={e => up({ share: e.target.checked })} /><span>Count my taps to help make better products. Never my name, photos or words.</span></label>}
      <p className="note">This is what the Lab learns from. <button className="linkbtn" style={{ display: 'inline', width: 'auto', padding: 0 }} onClick={() => go('lab')}>See the Lab</button></p>
    </section>
  );
}
