import React from 'react';
import { rulesFor, STATUS_LABEL } from '../rules.js';

/* Every decision REBOUND makes, with its source, date and status. */
export default function Rules({ c, S, go }) {
  const rules = rulesFor(c), n = rules.filter(r => r.status === 'clinician-confirmed').length;
  const what = r => r.decides === 'call' ? 'Contact the clinic the same day' : r.decides === 'ask' ? 'No rule: ask the clinician' : r.decides === 'allow' ? 'Allowed from the start' : `Paused until day ${r.day} (${c.fmt(r.day)})`;
  return (
    <>
      <button className="back" onClick={() => go('more')}>‹ More</button>
      <section className="card">
        <p className="eyebrow">Rules · where every decision comes from</p>
        <h2>{rules.length} rules · {n} confirmed by the clinic</h2>
        <p className="sub">Clinician instructions win over rules. Demo rules are marked until a dermatologist reviews them.</p>
        <div className="list">{rules.map(r => (
          <div className="row" key={r.id}><div className="t"><b>{r.label}</b><span style={{ color: 'var(--ink)' }}>{what(r)}</span>
            <span className="src"><i className={'st ' + r.status} />{STATUS_LABEL[r.status]} · {r.source} · {r.date}</span></div></div>))}</div>
      </section>
    </>
  );
}
