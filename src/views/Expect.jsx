import React, { useState } from 'react';
import { expectFor, WORSE } from '../expect.js';

export default function Expect({ c, S, go }) {
  const list = expectFor(c.P.proc, S.day), [pick, setPick] = useState(list.length === 1 ? list[0].k : null), g = list.find(x => x.k === pick);
  return (<>
    <button className="back" onClick={() => go('more')}>‹ More</button>
    <section className="card"><p className="eyebrow">Day {S.day} · {c.P.proc}</p><h2>Is this what usually happens?</h2>
      <p className="sub">I can show you what published guides describe. Whether your own skin is healing well is something only your clinic can say.</p>
      {list.length > 1 && <><p className="sub" style={{ marginBottom: 4 }}>Which one did my clinic do?</p><div className="chips" role="group" aria-label="Type of procedure">{list.map(x => <button key={x.k} aria-pressed={pick === x.k} onClick={() => setPick(x.k)}>{x.k}</button>)}</div>
        <p className="note">Not sure? Ask your clinic before comparing: the times are very different.</p></>}
      {!list.length && <p>I have no published guide checked for this procedure yet. Your clinic's sheet comes first.</p>}
      {g && <div className="lab-res" aria-live="polite">
        <span className="pill neutral">Guide's range: {g.heal[0]} to {g.heal[1]} days</span>
        {g.now.length > 0 ? <ul style={{ margin: '10px 0', paddingLeft: 20 }}>{g.now.map(x => <li key={x} style={{ marginBottom: 6 }}>{x}</li>)}</ul> : <p>The guide describes nothing specific for day {S.day}.</p>}
        {g.past && <p><b>You are past that range.</b> If your skin still looks or feels healing, tell your clinic. It may have a reason, and they should know.</p>}
        <p className="note">In our words, from <a href={g.src.u} target="_blank" rel="noreferrer">{g.src.n}</a>, read on 23 December 2026. General information, not about your skin.</p></div>}</section>
    <section className="card"><h2>When to stop comparing and call</h2>
      <ul style={{ margin: '6px 0 12px', paddingLeft: 20 }}>{WORSE.map(x => <li key={x} style={{ marginBottom: 6 }}>{x}</li>)}</ul>
      <div className="btns"><button className="cta" onClick={() => go('checkin')}>Tell REBOUND how it is today</button><button className="cta sec" onClick={() => go('passport')}>My summary for the clinic</button></div></section>
  </>);
}
