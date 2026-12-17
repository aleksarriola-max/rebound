import React, { useState } from 'react';
import { clamp, r1, band } from '../engine.js';

const W = 372, H = 214, pl = 28, pr = 10, pt = 28, pb = 24, YMAX = 8;

/* Healing curve: my values, expected curve, usual band, projection, optional what-if paths. */
export default function Chart({ c, m, day, extra = [], hint, fresh, cost }) {
  const { XMAX, EVENT, PHASES, fmt, E, A, proj, M } = c;
  const [hov, setHov] = useState(null);
  const X = d => pl + (d / XMAX) * (W - pl - pr);
  const Y = v => pt + (1 - clamp(v, 0, YMAX) / YMAX) * (H - pt - pb);
  const path = pts => pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('');
  /* Smooth line through the daily points (Catmull-Rom to cubic Bezier, tension kept low so it never overshoots much). */
  const smooth = pts => {
    const q = pts.map(p => [X(p[0]), Y(p[1])]);
    if (q.length < 3) return path(pts);
    let d = `M${q[0][0].toFixed(1)} ${q[0][1].toFixed(1)}`;
    for (let i = 0; i < q.length - 1; i++) {
      const p0 = q[i - 1] || q[i], p1 = q[i], p2 = q[i + 1], p3 = q[i + 2] || p2, t = 0.18;
      const c1 = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t], c2 = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
      d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  };
  const gid = 'g' + m;
  const up = [], lo = [], ex = [], ac = [], pp = [];
  for (let d = 0; d <= XMAX; d++) { const e = E(m, d); up.push([d, e + band(e)]); lo.push([d, Math.max(0, e - band(e))]); ex.push([d, e]); }
  for (let d = 0; d <= day; d++) ac.push([d, A(m, d)]);
  const pj = proj(m, day);
  for (let d = day; d <= XMAX; d++) pp.push([d, pj(d)]);
  const bandPath = path(up) + path(lo.slice().reverse()).replace('M', 'L') + 'Z';
  const last = ac[ac.length - 1];
  const onMove = e => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    setHov(clamp(Math.round(((x - pl) / (W - pl - pr)) * XMAX), 0, XMAX));
  };
  const readout = () => {
    if (hov === null) return hint || 'Tap or drag on the chart to read any day.';
    const e0 = E(m, hov), b = band(e0);
    return (
      <>
        <b>D{hov}</b> · {fmt(hov)} · {hov <= day ? <>you <b>{r1(A(m, hov))}</b></> : <>projected <b>{r1(pj(hov))}</b></>} · expected {r1(e0)} (usual {r1(Math.max(0, e0 - b))}–{r1(e0 + b)})
        {extra.filter(() => hov >= day).map(x => <span key={x.k} style={{ color: x.c, fontWeight: 700 }}> · {x.k} {r1(x.fn(hov))}</span>)}
      </>
    );
  };
  return (
    <>
      <svg key={day + m + (fresh ? 'f' : '')} className={'chart' + (fresh ? ' fresh' : '')} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${M[m].label} over recovery days: your curve, expected curve and usual band`} onPointerMove={onMove} onPointerDown={onMove}>
        <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A6B78" stopOpacity=".28" /><stop offset="1" stopColor="#0A6B78" stopOpacity="0" /></linearGradient></defs>
        {PHASES.filter(p => p.from < XMAX).map(p => {
          const b = Math.min(p.to + 1, XMAX), on = day >= p.from && day <= p.to;
          return (<g key={p.k}><rect x={X(p.from)} y="6" width={X(b) - X(p.from) - 1} height="14" rx="3" fill={p.c} opacity={on ? 0.95 : 0.28} /><text x={X(p.from) + 4} y="16" fontSize="9" fontWeight="700" fill="#fff">{X(b) - X(p.from) > 34 ? p.k : ''}</text></g>);
        })}
        {[0, 2, 4, 6, 8].map(v => (<g key={v}><line x1={pl} x2={W - pr} y1={Y(v)} y2={Y(v)} stroke="#E3E8EE" /><text x={pl - 5} y={Y(v) + 3} fontSize="9" textAnchor="end" fill="#5A6778">{v}</text></g>))}
        {Array.from({ length: Math.floor(XMAX / 7) + 1 }, (_, i) => i * 7).map(d => <text key={d} x={X(d)} y={H - 8} fontSize="9" textAnchor="middle" fill="#5A6778">D{d}</text>)}
        <path className="fadein" d={bandPath} fill="var(--band)" />
        <path d={path(ex)} fill="none" stroke="var(--exp)" strokeWidth="1.6" strokeDasharray="4 3" />
        <line x1={X(EVENT.day)} x2={X(EVENT.day)} y1="22" y2={H - pb} stroke="#C9455E" strokeWidth="1.4" strokeDasharray="2 3" />
        <g transform={`translate(${X(EVENT.day)} ${pt + 4})`}><rect x="-34" y="-1" width="32" height="13" rx="6" fill="#FBE9EC" /><text x="-18" y="9" fontSize="8.5" textAnchor="middle" fill="#C9455E" fontWeight="700">D{EVENT.day}</text></g>
        <path d={path(pp)} fill="none" stroke="var(--me)" strokeWidth="2" strokeDasharray="1.5 3.5" strokeLinecap="round" />
        {cost && (() => {
          /* The cost of acting today, drawn as the area between the two paths. */
          const top = [], bot = []; let best = [day, 0];
          for (let d = day; d <= XMAX; d += 0.5) { const a = cost.today(d), b = cost.wait(d); top.push([d, Math.max(a, b)]); bot.push([d, Math.min(a, b)]); if (d >= day + 3 && a - b > best[1]) best = [d, a - b]; }
          const dArea = path(top) + path(bot.slice().reverse()).replace('M', 'L') + 'Z';
          const lx = X(best[0]), ly = Y((cost.today(best[0]) + cost.wait(best[0])) / 2);
          return (<g className="cost">
            <path d={dArea} fill="#C9455E" opacity=".16" />
            {best[1] > 0.15 && cost.label && <g transform={`translate(${Math.min(W - pr - 60, lx + 6)} ${Math.max(pt + 18, ly - 30)})`}><rect width="58" height="17" rx="8.5" fill="#C9455E" /><text x="29" y="12" fontSize="9.5" fontWeight="700" fill="#fff" textAnchor="middle">{cost.label}</text></g>}
          </g>);
        })()}
        {extra.map(x => {
          const q = []; for (let d = day; d <= XMAX; d += 0.5) q.push([d, x.fn(d)]);
          return <path key={x.k} d={path(q)} fill="none" stroke={x.c} strokeWidth="2.4" strokeDasharray={x.dash ? '6 3' : undefined} />;
        })}
        <line x1={X(day)} x2={X(day)} y1="22" y2={H - pb} stroke="var(--ink)" strokeOpacity=".35" />
        <path className="area" d={smooth(ac) + `L${X(day).toFixed(1)} ${Y(0).toFixed(1)}L${X(0).toFixed(1)} ${Y(0).toFixed(1)}Z`} fill={`url(#${gid})`} />
        <path className="draw" pathLength="1" d={smooth(ac)} fill="none" stroke="var(--me)" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" />
        {ac.map((p, i) => <circle key={p[0]} className="dotin" style={{ animationDelay: (0.15 + (i / Math.max(1, ac.length)) * 1.1).toFixed(2) + 's' }} cx={X(p[0])} cy={Y(p[1])} r="2" fill="#fff" stroke="var(--me)" strokeWidth="1.4" />)}
        {fresh && <text className="newpt" x={X(last[0])} y={Y(last[1]) + 20} fontSize="9.5" fontWeight="700" textAnchor="middle" fill="#0A6B78">Saved</text>}
        <circle className="halo" cx={X(last[0])} cy={Y(last[1])} r="5.5" fill="var(--me)" />
        <circle className="pulse" cx={X(last[0])} cy={Y(last[1])} r="5.5" fill="var(--me)" stroke="#fff" strokeWidth="2" />
        <text x={X(day) + 7} y={Y(last[1]) - 9} fontSize="10" fontWeight="700" fill="var(--ink)">Today</text>
        {hov !== null && <line x1={X(hov)} x2={X(hov)} y1="22" y2={H - pb} stroke="var(--ink)" strokeWidth="1" pointerEvents="none" />}
        <rect x={pl} y="22" width={W - pl - pr} height={H - pt - pb + 6} fill="transparent" />
      </svg>
      <div className="ro">{readout()}</div>
    </>
  );
}
