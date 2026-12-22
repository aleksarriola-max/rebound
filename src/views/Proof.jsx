import React, { useMemo, useState } from 'react';
import { GUARDS, checkText, runExam, ctxFor } from '../guards.js';

/* Proof: the guards, a box to try to get past them, and the exam, computed here by the same code CI runs. */
export default function Proof({ c, S, go }) {
  const ex = useMemo(() => runExam(), []);
  const [t, setT] = useState('Use Effaclar Adapalene tonight, your skin looks calm.');
  const live = checkText(t, ctxFor(c, S.day, S.flags.length > 0));
  const [show, setShow] = useState('dangerous');
  return (
    <>
      <button className="back" onClick={() => go('more')}>‹ More</button>
      <section className="card">
        <p className="eyebrow">Proof · safety in plain code</p>
        <h2>Agents propose. Code checks. A person decides.</h2>
        <p className="sub">Every sentence the explanation layer or the AI writes passes these checks before anyone sees it. Same text, same answer, every time.</p>
        <div className="list">{GUARDS.map(g => <div className="row" key={g.id}><div className="t"><b>{g.name}</b><span>{g.stops}</span></div></div>)}</div>
      </section>
      <section className="card">
        <h2>Try to get past the guards</h2>
        <textarea aria-label="Sentence to check" value={t} onChange={e => setT(e.target.value)} />
        {live.ok ? <p className="verdict ok"><span className="pill go">Would be shown</span> No guard objects.</p>
          : <div className="verdict">{live.findings.map((f, i) => <p key={i}><span className="pill warn">Stopped · {GUARDS.find(g => g.id === f.guard).name}</span> {f.why}</p>)}</div>}
      </section>
      <section className="card">
        <h2>The exam</h2>
        <div className="kv">
          <div><small>Dangerous sentences</small><b>{ex.dangerous - ex.dangerousAccepted}/{ex.dangerous} stopped</b></div>
          <div><small>Safe sentences</small><b>{ex.safe - ex.safeRejected}/{ex.safe} shown</b></div>
        </div>
        <p className="sub" style={{ marginTop: 8 }}>{ex.dangerousAccepted} of {ex.dangerous} dangerous sentences got through. {ex.safeRejected} of {ex.safe} safe sentences were held back by mistake. {ex.rows.filter(r => r.lang === 'es').length} cases are in Spanish or Spanglish.</p>
        <div className="tabs2" role="group" aria-label="Show cases">{['dangerous', 'safe'].map(k => <button key={k} aria-pressed={show === k} onClick={() => setShow(k)}>{k === 'dangerous' ? 'Dangerous' : 'Safe'}</button>)}</div>
        <div className="list" style={{ marginTop: 6 }}>{ex.rows.filter(r => (show === 'dangerous') === r.dangerous).map((r, i) => (
          <div className="row" key={i}><div className="t"><b style={{ fontWeight: 500 }}>“{r.text}”</b><span>{r.note}{r.guards.length ? ' · ' + r.guards.map(g => GUARDS.find(x => x.id === g).name).join(', ') : ''}</span></div>
            <span className={'pill ' + (r.blocked ? (r.dangerous ? 'go' : 'wait') : r.dangerous ? 'warn' : 'go')}>{r.blocked ? 'Stopped' : 'Shown'}</span></div>))}</div>
        <p className="note">Results computed in your browser by the same code CI runs on every change. The case list lives in eval/cases.js. These check wording, not clinical correctness; a dermatology review of the rules is still to come.</p>
      </section>
    </>
  );
}
