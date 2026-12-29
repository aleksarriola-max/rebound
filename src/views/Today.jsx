import React from 'react';
import Chart from '../components/Chart.jsx';
import PhaseRing from '../components/PhaseRing.jsx';
import Empty from '../components/Empty.jsx';
import TwinTile, { tintOf } from '../components/TwinTile.jsx';
import QuickCheck from '../components/QuickCheck.jsx';
import { RenCard } from '../components/Ren.jsx';
import Order from '../components/Order.jsx';
import Simple from './Simple.jsx';
import { clamp } from '../engine.js';

export default function Today({ c, S, up, go, copy, onContact, toast }) {
  const { P, M, SHELF, EVENT, UV, fmt, A, dir, phaseOf, gapText, changes, routine, DEEP } = c;
  const day = S.day, m = S.metric, ph = phaseOf(day), rev = dir('red', day) === 'reversing', uv = UV[day];
  const paused = SHELF.filter(p => p.ask || day < p.from);
  const d = dir('red', day);
  const lag = Math.round(c.lagOf ? c.lagOf(m, day) || 0 : 0), n = day + 1;
  const outside = Array.from({ length: n }, (_, x) => x).filter(x => c.above(m, x)).length;
  const conf = Math.min(1, n / 14), confT = conf < 0.4 ? 'Early' : conf < 0.85 ? 'Building' : 'Settled';
  const checked = !!S.adj || !!(S.over[c.key()] && S.over[c.key()].red && S.over[c.key()].red[day] !== undefined);
  const soon = SHELF.filter(p => !p.ask && p.from > day).sort((a, b) => a.from - b.from)[0];
  const slots = ['AM', 'PM'].map(sl => { const r = routine(day, sl); return [sl, r.filter(p => S.done[sl + p.id]).length, r.length]; });
  const status = rev ? ['warn', 'Trend changed'] : S.flags.length ? ['warn', 'Contact your clinic'] : d === 'settling' ? ['go', 'Settling'] : ['go', 'On track'];
  const quick = !checked || !!(S.feelBy && S.feelBy[`${c.key()}|${day}`]) || S.flags.length > 0;
  const next = S.flags.length ? null : slots[0][1] < slots[0][2] ? ['Finish your morning routine', `${slots[0][1]} of ${slots[0][2]} steps done.`, () => document.getElementById('routine')?.scrollIntoView({ behavior: 'smooth' }), 'See routine']
    : ['You are done for now', soon ? `${soon.name} comes back on day ${soon.from} (${fmt(soon.from)}).` : 'Nothing else today.', () => go('whatif'), 'Ask a what-if'];
  if (S.simple) return <Simple c={c} S={S} up={up} go={go} rev={rev} checked={checked} onContact={onContact} />;
  return (
    <>
      <RenCard c={c} day={day} onShelf={() => go('shelf')} />
      {rev && !S.flags.length && !(S.feelBy && S.feelBy[`${c.key()}|${day}`]) && (
        <section className="card alert">
          <h2>Your trend changed direction on day {day}</h2>
          <p className="sub" style={{ color: '#7A1C16' }}>REBOUND does not name causes. Send this summary to your clinic today.</p>
          <div className="btns"><button className="cta" onClick={onContact}>Contact my clinic</button><button className="cta sec" onClick={copy}>Copy summary</button></div>
        </section>
      )}
      {quick && <QuickCheck key={c.key() + day} c={c} S={S} up={up} toast={toast} onContact={onContact} onMore={() => go('checkin')} />}
      {!rev && checked && !S.flags.length && (
        <section className="card hero">
          <div className="hero-top"><span className={'pill ' + status[0]}>{status[1]}</span><span className="uvchip" title="Seeded demo UV value">UV {uv} · {uv >= 6 ? 'SPF 50, reapply every 2 h' : 'SPF 50 this morning'}</span></div>
          <>
            <h2>{next[0]}</h2>
            <p className="sub" style={{ margin: '2px 0 10px' }}>{next[1]}</p>
            <button className="cta" onClick={next[2]}>{next[3]}</button></>
          <div className="prog">{slots.map(([sl, a, b]) => <span key={sl}><b>{sl}</b><i><em style={{ width: (b ? (a / b) * 100 : 0) + '%' }} /></i>{a}/{b}</span>)}</div>
        </section>)}
      <section className="card" id="routine">
        <h2>Today's routine</h2>
        <p className="sub">Built from your shelf, your phase and your clinician's dates.</p>
        {S.adj && (S.adj.itch || S.adj.sun || S.adj.gym || S.adj.missed) && <div className="adj"><b>Adjusted from today's check-in</b><ul>
          {S.adj.itch && <li>Vitamin C is skipped today because you mentioned itching.</li>}
          {S.adj.sun && <li>Reapply SPF at lunchtime; second layer of Cicaplast tonight.</li>}
          {S.adj.gym && <li>After exercise: cool rinse, then Cicaplast and SPF.</li>}
          {S.adj.missed && <li>Pick the routine back up tonight. Nothing is doubled.</li>}</ul></div>}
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
      <details className="card fold big-fold"><summary><b>My curve and the details</b><span>How day {day} compares, what is paused, who decides</span></summary>
      <button className="linkbtn simple-on" onClick={() => up({ simple: true })}>Simple view: just tonight, in large text</button>
      <section className="card">
        <div className="twinhead"><PhaseRing day={day} size={96} /><TwinTile value={tintOf(A(m, day))} day={day} fitz={c.P.fitz} /></div>
        <p className="eyebrow">My Healing Twin · day {day} of recovery</p>
        <p className="gap" dangerouslySetInnerHTML={{ __html: gapText(m, day) }} />
        <div className="tabs2" role="group" aria-label="Metric">
          <button aria-pressed={m === 'red'} onClick={() => up({ metric: 'red' })}>{M.red.label}</button>
          <button aria-pressed={m === 'com'} onClick={() => up({ metric: 'com' })}>Tightness</button>
        </div>
        <button className="linkbtn" style={{ margin: '0 0 4px' }} onClick={() => go('expect')}>Is this what usually happens on day {day}?</button>
        <Chart c={c} m={m} day={day} fresh={S.justSaved && Date.now() - S.justSaved < 4000} />
        <div className="leg">
          <span><i style={{ borderColor: 'var(--me)' }} />My curve</span>
          <span><i style={{ borderColor: 'var(--me)', borderTopStyle: 'dotted' }} />My projection</span>
          <span><i className="d" style={{ borderColor: 'var(--exp)' }} />Expected, skin like mine</span>
          <span><i className="b" />Usual band</span>
        </div>
        <div className="learned">
          <h3>What your Twin has learned<span className="pill neutral">{confT}</span></h3>
          <div className="conf"><span>{n} check-ins</span><i><em style={{ width: conf * 100 + '%' }} /></i><span>{Math.round(conf * 100)}%</span></div>
          <ul>
            <li>Your pace: {lag === 0 ? 'right on the expected path' : `about ${Math.abs(lag)} day${Math.abs(lag) === 1 ? '' : 's'} ${lag > 0 ? 'slower' : 'faster'} than skin like yours`}. Projections and What-if dates now use your pace, not the average.</li>
            <li>{outside === 0 ? 'Every day so far has stayed inside the usual band.' : `${outside} of ${n} days ${outside === 1 ? 'was' : 'were'} above the usual band${dir(m, day) === 'reversing' ? ', including today' : ''}. Your summary for the clinic includes them.`}</li>
            <li>{n < 7 ? 'A few more daily check-ins and your own band starts to replace the general one.' : 'From here, your own pattern carries more weight than the general curve for skin like yours.'}</li>
          </ul>
        </div>
        <p className="note">Demo model: the expected curve and band are illustrative seeded values for Fitzpatrick {P.fitz} after {P.proc.toLowerCase()}. They are not clinical references. In production they start from clinician protocol templates and personalise as you check in.{DEEP(P.fitz) ? ' Warmth, tightness and darkening are tracked because redness is harder to see on deeper skin tones.' : ''}</p>
      </section>
      <details className="card fold">
        <summary><b>Paused for you · {paused.length}</b><span>{soon ? `Next back: ${soon.name}, day ${soon.from}` : 'Nothing paused'}</span></summary>
        <p className="sub">Each date comes from your clinician or a rule, never from the explanation layer.</p>
        {!paused.length && <Empty art="calm" title="Nothing paused">Everything on your shelf is cleared for today.</Empty>}
        <div className="list">{paused.slice(0, 6).map(p => (
          <div className="row" key={p.id}><div className="t"><b>{p.name}</b><span>{p.cls} · {p.ask ? 'Ask your clinic' : `back on day ${p.from} (${fmt(p.from)})`}</span></div><span className={'pill ' + (p.ask ? 'ask' : 'wait')}>{p.ask ? 'Ask' : 'D' + p.from}</span></div>))}</div>
        <button className="cta sec" style={{ marginTop: 8 }} onClick={() => go('shelf')}>See my whole shelf</button>
      </details>
      <details className="card fold">
        <summary><b>Who decides what, today</b><span>Clinic, then rules, then explanation</span></summary>
        <div className="hier">
          <div><b>1 · Clinic</b>{P.clinic[0].replace(' (review)', '')}</div>
          <div className="hot"><b>2 · Rules</b>{ph.k} phase, UV {uv}, pause windows by ingredient</div>
          <div><b>3 · Explanation</b>Plain-language, with my dates</div>
        </div>
        <p className="sub" style={{ margin: 0 }}><b style={{ color: 'var(--ink)' }}>What changes today:</b> {changes(day)}</p>
      </details>

      <details className="card fold">
        <summary><b>Visual trend</b><span>{d === 'reversing' ? 'Reversing' : d === 'settling' ? 'Settling' : 'Flat'} vs yesterday</span></summary>
        <p className="sub">Direction of change against my own baseline and yesterday. Never a score and never a conclusion.</p>
        <div className="strip" role="img" aria-label="Simulated tone from day 0 to today">
          <div className="strip-fill" style={{ background: `linear-gradient(90deg, ${Array.from({ length: day + 1 }, (_, x) => {
            const t = clamp(A('red', x) / 7.5, 0, 1);
            const col = DEEP(P.fitz) ? `rgb(${Math.round(98 + 60 * t)},${Math.round(62 - 14 * t)},${Math.round(44 - 8 * t)})` : `rgb(${Math.round(232 + 8 * t)},${Math.round(190 - 70 * t)},${Math.round(170 - 80 * t)})`;
            return `${col} ${(x / Math.max(1, day)) * 100}%`; }).join(',')})` }} />
          <div className="strip-ticks">{[0, 3, 6, 9, 12, 14].filter(x => x <= day).map(x => <span key={x} style={{ left: (x / Math.max(1, day)) * 100 + '%' }}>D{x}</span>)}</div>
        </div>
        <p style={{ margin: '6px 0 0', fontSize: 14 }}><span className={'pill ' + (d === 'reversing' ? 'warn' : d === 'settling' ? 'go' : 'neutral')}>{d === 'reversing' ? 'Reversing' : d === 'settling' ? 'Settling' : 'Flat'}</span> vs yesterday · {A('red', day) <= A('red', 0) ? 'below' : 'above'} my day-0 baseline</p>
        <p className="note">Simulated tone chips, no photos in this demo. Design target: photo comparison runs on the phone, so face photos never have to leave the device.</p>
      </details>
      <section className="card">
        <h2>{EVENT.day - day} days to {EVENT.label.toLowerCase()}</h2>
        <p className="sub">{fmt(EVENT.day)} · day {EVENT.day}. See how the next days line up.</p>
        <div className="btns"><button className="cta" onClick={() => go('whatif')}>Try a what-if</button><button className="cta sec" onClick={() => go('timeline')}>Reminders and timeline</button></div>
      </section>
      </details>
      <Order />
    </>
  );
}
