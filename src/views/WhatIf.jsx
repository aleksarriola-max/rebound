import React from 'react';
import Chart from '../components/Chart.jsx';
import { ruleOf, STATUS_LABEL } from '../rules.js';

export default function WhatIf({ c, S, up }) {
  const { WI, EVENT, M, fmt, phaseOf, whatIf, explain } = c;
  const day = S.day, it = WI.find(x => x.id === S.wi), w = whatIf(it, day);
  const pill = w.verdict === 'go' ? ['go', 'Go ahead'] : w.verdict === 'wait' ? ['wait', `Pause until D${it.min}`] : ['ask', 'Ask clinician'];
  const extra = !w.fn ? [] : w.verdict === 'wait' ? [{ fn: w.fn, c: '#C9455E', dash: 1, k: 'If today' }, { fn: w.base, c: '#1B7F54', k: 'If I wait' }] : [{ fn: w.fn, c: '#C9455E', dash: 1, k: 'If today' }];
  const q = `${it.label.replace('Restart ', '')} (${it.sub}): can I use it, and from which day?`;
  return (
    <>
      <section className="card">
        <p className="eyebrow">What if I do this today?</p>
        <h2>Ask the Twin before you act</h2>
        <p className="sub">Day {day} · {fmt(day)} · {phaseOf(day).k}. Rules decide, then the Twin explains in your dates.</p>
        <div className="chips" role="group" aria-label="Choose a product or activity">
          {WI.map(x => <button key={x.id} aria-pressed={x.id === it.id} onClick={() => up({ wi: x.id })}>{x.label}<small>{x.sub}</small></button>)}
        </div>
      </section>
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><h2 style={{ margin: 0 }}>{it.label} today</h2><span className={'pill ' + pill[0]}>{pill[1]}</span></div>
        <p className="sub" style={{ marginTop: 4 }}>Decided by: <b style={{ color: 'var(--ink)' }}>{w.layer}</b>{it.min != null ? ` · window opens day ${it.min} (${fmt(it.min)})` : ''}</p>
        {(r => r && <p className="src" style={{ margin: '0 0 6px' }}><i className={'st ' + r.status} />{STATUS_LABEL[r.status]} · {r.source} · {r.date}</p>)(ruleOf(c, it.id))}
        {w.fn && (<>
          <Chart c={c} m="red" day={day} extra={extra} cost={w.verdict === 'wait' && w.base ? { today: w.fn, wait: w.base, label: w.delay > 0 ? `+${w.delay} day${w.delay === 1 ? '' : 's'}` : '' } : null} hint="Tap or drag on the chart to compare the two paths. The shaded area is the cost of acting today." />
          <div className="leg"><span><i style={{ borderColor: '#1B7F54' }} />If I wait</span><span><i className="d" style={{ borderColor: '#C9455E' }} />If I do it today</span><span><i style={{ borderColor: 'var(--me)' }} />My curve</span></div>
          <div className="kv">
            <div><small>{M.red.label} near baseline</small><b>{w.s0 !== null ? 'D' + Math.round(w.s0) : '–'} → {w.s1 !== null ? 'D' + Math.round(w.s1) : '–'}</b></div>
            <div><small>Pigmentation-watch window</small><b>{w.delay > 0 ? '+' + w.delay + (w.delay === 1 ? ' day' : ' days') : 'no change'}</b></div>
            <div><small>{EVENT.label}</small><b>D{EVENT.day} · {fmt(EVENT.day)}</b></div>
            <div><small>Margin if I wait</small><b>{w.s0 !== null ? Math.round(EVENT.day - w.s0) + ' days' : '–'}</b></div>
          </div></>)}
        <dl className="explain">{explain(it, w, day).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {w.verdict === 'ask' && !S.questions.includes(q) && <button className="cta" onClick={() => up({ questions: [...S.questions, q] })}>Add to my questions for the clinic</button>}
        {w.verdict === 'ask' && S.questions.length > 0 && <p className="sub" style={{ marginTop: 8 }}>Saved questions: {S.questions.join('; ')}</p>}
        <p className="note">Demo model: the sizes of the bump and the day estimates are illustrative arithmetic on the seeded curve, not clinical estimates. The verdict itself comes only from the clinician or rule date; the explanation cannot change it.</p>
      </section>
    </>
  );
}
