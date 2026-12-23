import React, { useState } from 'react';
import { planFrom } from '../paper.js';
import { makeCode, readCode, checkOf } from '../passcode.js';
import { newKey, sealCode, openSeal } from '../seal.js';
import { startFor } from '../data.js';
import { note } from '../run.js';
/* Forge a clinic's plan in front of everyone. It really signs, really edits the link and really checks it. */
export default function SealTry() {
  const [day, setDay] = useState(3), [out, setOut] = useState(null), [busy, setBusy] = useState(false);
  const run = async forge => {
    setBusy(true);
    try {
      const code = makeCode('custom', planFrom('Microneedling', [{ id: 'ret', day: 28 }], startFor(1)), 1, { checkins: true, shelf: true, days: 30 }), sealed = await sealCode(code, await newKey());
      const body = code.slice(0, code.lastIndexOf('-')).replace('.r28', '.r' + day), sent = forge ? sealed.replace(code, `${body}-${checkOf(body)}`) : sealed;
      const r = await openSeal(sent), d = readCode(sent.split('~')[0]);
      note('seal', r.state); setOut({ ...r, from: sealed.slice(0, 34), to: sent.slice(0, 34), typo: d.ok, says: d.ok && d.custom.over.ret });
    } catch (e) { setOut({ state: 'error' }); }
    setBusy(false);
  };
  return (
    <section className="card sealtry"><h2>Change a clinic's date</h2>
      <p className="sub">The clinic said: no retinoid until <b>day 28</b>. Pick the day you wish it said and send the patient your version.</p>
      <label>No retinoid until day <b>{day}</b><input type="range" min="1" max="27" value={day} onChange={e => { setDay(+e.target.value); setOut(null); }} /></label>
      <button className="cta" disabled={busy} onClick={() => run(true)}>Send my version</button>
      <button className="cta sec" disabled={busy} onClick={() => run(false)}>Send the clinic's version</button>
      <div aria-live="polite">{out && out.state === 'broken' && <div className="sealout bad"><b>The patient's phone did not open it</b><p>This plan was changed after the clinic sealed it.</p><p className="code">{out.from}…<br />{out.to}…</p>{out.typo && <p>Your link looked right: it even passes the old typing check and says day {out.says}. The signature is what caught it.</p>}</div>}
        {out && out.state === 'ok' && <div className="sealout good"><b>Opened. Sealed by the clinic</b><p>{out.words}</p><p>Day {out.says}, exactly as signed.</p></div>}
        {out && out.state === 'error' && <p className="note">This browser cannot sign here.</p>}</div>
      <p className="note">The seal proves that nobody changed the plan. It does not prove who the clinic is: someone would have to vouch for each clinic's key.</p>
    </section>);
}
