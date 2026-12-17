import React, { useEffect, useState } from 'react';
import { PHASES } from '../data.js';

/* Original animated recovery indicator. A ring split into the 4 phases (sized by days),
   a marker that travels to the current day, and a centre icon that changes per phase.
   mode="loop": tours the phases (Start screen). mode="day": shows the given day (Today). */
const SPAN = 42, C = 60, R = 46;
const ICONS = {
  Protect: 'M60 40l14 5v11c0 9-6 15-14 19-8-4-14-10-14-19V45z',
  Repair: 'M55 42h10v13h13v10H65v13H55V65H42V55h13z',
  Transition: 'M42 56h20v-9l16 13-16 13v-9H42z',
  Maintain: 'M44 61l5-5 7 7 15-15 5 5-20 20z',
};
const LINE = {
  Protect: 'Days 0–2 · calm and shield',
  Repair: 'Days 3–13 · barrier rebuilds',
  Transition: 'Days 14–27 · actives return slowly',
  Maintain: 'Day 28+ · your routine, protected',
};
const ang = d => (Math.min(d, SPAN) / SPAN) * 360 - 90;
const pt = (a, r = R) => [C + r * Math.cos((a * Math.PI) / 180), C + r * Math.sin((a * Math.PI) / 180)];
const arc = (a0, a1) => {
  const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};
const STOPS = [1, 8, 20, 34];

export default function PhaseRing({ mode = 'day', day = 0, size = 132 }) {
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [i, setI] = useState(0);
  useEffect(() => {
    if (mode !== 'loop' || reduce) return;
    const t = setInterval(() => setI(v => (v + 1) % STOPS.length), 2200);
    return () => clearInterval(t);
  }, [mode, reduce]);
  const d = mode === 'loop' ? STOPS[i] : day;
  const ph = PHASES.find(p => d >= p.from && d <= p.to);
  const a = ang(d);
  return (
    <div className="pring" role="img" aria-label={`Recovery phase: ${ph.k}, day ${d}`}>
      <svg viewBox="0 0 120 120" width={size} height={size}>
        <circle cx={C} cy={C} r={R} fill="none" stroke="#E3E8EE" strokeWidth="9" />
        {PHASES.map(p => {
          const a0 = ang(p.from) + 1.5, a1 = ang(Math.min(p.to + 1, SPAN)) - 1.5, on = p.k === ph.k;
          return <path key={p.k} d={arc(a0, a1)} fill="none" stroke={p.c} strokeWidth={on ? 11 : 7} strokeLinecap="round" opacity={on ? 1 : 0.3} className="pr-seg" />;
        })}
        <g className="pr-mark" style={{ transform: `rotate(${a + 90}deg)` }}>
          <circle cx={C} cy={C - R} r="6.5" fill="#fff" stroke={ph.c} strokeWidth="3" />
        </g>
        <circle cx={C} cy={C} r="30" fill={ph.c} opacity=".1" className="pr-glow" key={'g' + ph.k} />
        <path key={ph.k} d={ICONS[ph.k]} fill={ph.c} className="pr-icon" />
      </svg>
      <div className="pr-txt" key={'t' + ph.k}>
        <b style={{ color: ph.c }}>{ph.k}</b>
        <span>{LINE[ph.k]}</span>
      </div>
    </div>
  );
}
