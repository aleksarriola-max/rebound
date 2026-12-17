import React from 'react';
import Chart from '../components/Chart.jsx';
import PhaseRing from '../components/PhaseRing.jsx';
import { r1, clamp } from '../engine.js';

export default function Today({ c, S, up, go, copy }) {
  const { P, M, SHELF, EVENT, UV, fmt, A, dir, phaseOf, gapText, changes, routine, DEEP } = c;
  const day = S.day, m = S.metric, ph = phaseOf(day), rev = dir('red', day) === 'reversing', uv = UV[day];
  const paused = SHELF.filter(p => p.ask || day < p.from);
  const d = dir('red', day);
  return (
    <>
      {rev && (
        <section className="card alert">
          <h2>Your trend changed direction on day {day}</h2>
          <p className="sub" style={{ color: '#7A1C16' }}>REBOUND does not name causes. Send this summary to your clinic today.</p>
          <div className="btns"><button className="cta" onClick={copy}>Copy clinic summary</button><button className="cta sec" onClick={() => go('checkin')}>Review</button></div>
        </section>
      )}
      <section className="card">
        <PhaseRing day={day} size={96} />
        <p className="eyebrow">My Healing Twin · day {day} of recovery</p>
        <p className="gap" dangerouslySetInnerHTML={{ __html: gapText(m, day) }} />
        <div className="tabs2" role="group" aria-label="Metric">
          <button aria-pressed={m === 'red'} onClick={() => up({ metric: 'red' })}>{M.red.label}</button>
          <button aria-pressed={m === 'com'} onClick={() => up({ metric: 'com' })}>Tightness</button>
        </div>
        <Chart c={c} m={m} day={day} />
        <div className="leg">
          <span><i style={{ borderColor: 'var(--me)' }} />My curve</span>
          <span><i style={{ borderColor: 'var(--me)', borderTopStyle: 'dotted' }} />My projection</span>
          <span><i className="d" style={{ borderColor: 'var(--exp)' }} />Expected, skin like mine</span>
          <span><i className="b" />Usual band</span>
        </div>
        <p className="note">Demo model: the expected curve and band are illustrative seeded values for Fitzpatrick {P.fitz} after {P.proc.toLowerCase()}. They are not clinical references. In production they start from clinician protocol templates and personalise as you check in.{DEEP(P.fitz) ? ' Warmth, tightness and darkening are tracked because redness is harder to see on deeper skin tones.' : ''}</p>
      </section>
      <section className="card">
        <p className="eyebrow">Who decides what, today</p>
        <div className="hier">
          <div><b>1 · Clinic</b>{P.clinic[0].replace(' (review)', '')}</div>
          <div className="hot"><b>2 · Rules</b>{ph.k} phase, UV {uv}, pause windows by ingredient</div>
          <div><b>3 · Explanation</b>Plain-language, with my dates</div>
        </div>
        <p className="sub" style={{ margin: 0 }}><b style={{ color: 'var(--ink)' }}>What changes today:</b> {changes(day)}</p>
      </section>
      <section className="card uv">
        <b>{uv}</b>
        <div><b style={{ font: '700 14px var(--body)', color: 'var(--ink)' }}>UV {uv >= 8 ? 'very high' : uv >= 6 ? 'high' : 'moderate'} today (seeded demo value)</b>
          <div className="sub" style={{ margin: 0 }}>{uv >= 6 ? 'Rule: SPF 50 now, reapply every 2 hours, shade between 11 and 15.' : 'SPF 50 this morning as always.'}</div></div>
      </section>
      <section className="card">
        <h2>Today's routine</h2>
        <p className="sub">Built from your shelf, your phase and your clinician's dates.</p>
        <div className="list">
          {['AM', 'PM'].map((slot, i) => (
            <div className="row" key={slot} style={{ borderTop: i ? '1px solid var(--line)' : 0 }}>
              <span className="slot">{slot}</span>
              <div className="t">{routine(day, slot).map(p => (
                <label key={p.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '3px 0' }}>
                  <input type="checkbox" checked={!!S.done[slot + p.id]} onChange={e => up({ done: { ...S.done, [slot + p.id]: e.target.checked } })} style={{ width: 17, height: 17, accentColor: 'var(--me)' }} />
                  <span><b style={{ display: 'inline', fontSize: 14 }}>{p.name}</b> <span style={{ color: 'var(--mute)', fontSize: 12 }}>{p.brand}</span></span>
                </label>))}</div>
            </div>))}
        </div>
      </section>
      <section className="card">
        <h2>Paused for you · {paused.length}</h2>
        <p className="sub">Each date comes from your clinician or a rule, never from the explanation layer.</p>
        <div className="list">{paused.slice(0, 6).map(p => (
          <div className="row" key={p.id}><div className="t"><b>{p.name}</b><span>{p.cls} · {p.ask ? 'Ask your clinic' : `back on day ${p.from} (${fmt(p.from)})`}</span></div><span className={'pill ' + (p.ask ? 'ask' : 'wait')}>{p.ask ? 'Ask' : 'D' + p.from}</span></div>))}</div>
        <button className="cta sec" style={{ marginTop: 8 }} onClick={() => go('shelf')}>See my whole shelf</button>
      </section>
      <section className="card">
        <h2>Visual trend</h2>
        <p className="sub">Direction of change against my own baseline and yesterday. Never a score and never a conclusion.</p>
        <div className="swatches">{[0, 3, 6, 9, 12, 14].filter(x => x <= day).map(x => {
          const t = clamp(A('red', x) / 7.5, 0, 1);
          const col = DEEP(P.fitz) ? `rgb(${Math.round(98 + 60 * t)},${Math.round(62 - 14 * t)},${Math.round(44 - 8 * t)})` : `rgb(${Math.round(232 + 8 * t)},${Math.round(190 - 70 * t)},${Math.round(170 - 80 * t)})`;
          return <div className="sw" key={x} style={{ background: col }}><small>D{x}</small></div>;
        })}</div>
        <p style={{ margin: '6px 0 0', fontSize: 14 }}><span className={'pill ' + (d === 'reversing' ? 'warn' : d === 'settling' ? 'go' : 'neutral')}>{d === 'reversing' ? 'Reversing' : d === 'settling' ? 'Settling' : 'Flat'}</span> vs yesterday · {A('red', day) <= A('red', 0) ? 'below' : 'above'} my day-0 baseline</p>
        <p className="note">Simulated tone chips, no photos in this demo. Design target: photo comparison runs on the phone, so face photos never have to leave the device.</p>
      </section>
      <section className="card">
        <h2>{EVENT.day - day} days to {EVENT.label.toLowerCase()}</h2>
        <p className="sub">{fmt(EVENT.day)} · day {EVENT.day}. See how the next days line up.</p>
        <div className="btns"><button className="cta" onClick={() => go('whatif')}>Try a what-if</button><button className="cta sec" onClick={() => go('timeline')}>Timeline</button></div>
      </section>
    </>
  );
}
