import React, { useState } from 'react';
import { band } from '../engine.js';
import Order from './Order.jsx';
import { logEvent } from '../tester.js';
import { note } from '../run.js';

/* The mechanism on the first screen: what was expected, what happened, what to do next. Every number is Maya's invented data. */
export default function DayThree({ c, onContact, onOpen }) {
  const [day, setDay] = useState(3), W = 340, H = 118, N = 8, X = d => 8 + d / N * (W - 16), Y = v => 6 + (1 - v / 9.4) * (H - 26), pts = f => Array.from({ length: N + 1 }, (_, d) => `${X(d).toFixed(1)},${Y(f(d)).toFixed(1)}`);
  const e = d => c.E('red', d), a = c.A('red', day), high = c.above('red', day), usual = [...pts(d => e(d) + band(e(d))), ...pts(d => Math.max(0, e(d) - band(e(d)))).reverse()].join(' ');
  const real = Array.from({ length: day + 1 }, (_, d) => `${X(d).toFixed(1)},${Y(c.A('red', d)).toFixed(1)}`).join(' '), ret = c.SHELF.find(p => p.id === 'ret');
  const go = d => { setDay(d); if (d === 4) note('worse'); logEvent('call', 'day' + d); };
  return (
    <section className="d3" data-high={high ? '' : undefined} aria-labelledby="d3-h">
      <h2 className="d3-t">And between visits: is this on track?</h2>
      <p className="d3-who">Maya, day {day} after microneedling, deeper skin (Fitzpatrick V). <em>Invented person</em></p>
      <div className="d3-card">
        <div className="d3-nums"><span><i className="exp" />Expected <b>{e(day).toFixed(1)}</b></span><span><i className="me" />Maya says <b>{a.toFixed(1)}</b></span><span className={'pill ' + (high ? 'warn' : 'go')}>{high ? 'Above the usual range' : 'In the usual range'}</span></div>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Warmth from day 0 to 8. Expected on day ${day}: ${e(day).toFixed(1)}. Maya: ${a.toFixed(1)}.`}>
          <polygon points={usual} className="b" /><polyline points={pts(e).join(' ')} className="x" /><polyline points={real} className="r" />
          <circle cx={X(day)} cy={Y(a)} r="6" />{[0, 3, 4, 8].map(d => <text key={d} x={X(d)} y={H - 2} textAnchor={d === 0 ? 'start' : d === 8 ? 'end' : 'middle'} className={d === day ? 'on' : ''}>{d === 0 ? 'Day 0' : d}</text>)}
        </svg>
        <div aria-live="polite" className="d3-next"><h2 id="d3-h">{high ? 'Next step: contact her clinic today' : `Tonight: soothing cream. Retinoid: not until day ${ret.from}`}</h2>
          <p>{high ? 'It turned up instead of down. REBOUND does not guess why; it gets the summary ready.' : 'Her clinic set that date. REBOUND cannot move it earlier.'}</p></div>
        {high ? <div className="btns"><button className="cta" onClick={onContact}>Contact the clinic</button><button className="cta sec" onClick={() => go(3)}>Back to day 3</button></div>
          : <button className="cta" onClick={() => go(4)}>What if tomorrow is worse?</button>}
      </div>
      <Order />
      {onOpen && <button className="linkbtn d3-open" onClick={() => onOpen(day)}>Open Maya's day {day} in the app</button>}
    </section>);
}
