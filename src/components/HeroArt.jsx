import React from 'react';
/* Ambient art behind the start screen title: the Healing Twin drawing itself.
   Expected band fades in, the expected path draws dashed, "my" curve follows and settles into the band,
   a soft glow breathes behind today and a few particles drift. Original art, reduced-motion safe. */
const W = 400, H = 220;
const X = d => 10 + (d / 28) * (W - 20);
const Y = v => 20 + (1 - v / 8) * (H - 40);
const exp = d => 0.6 + 6.4 * Math.exp(-d / 4.2);
const me = d => 0.7 + 6.6 * Math.exp(-d / 5) + (d > 3 && d < 6 ? 0.5 * Math.sin((d - 3) * Math.PI / 3) : 0);
const line = (f, to = 28, from = 0) => { let s = ''; for (let d = from; d <= to; d += 0.5) s += (d > from ? 'L' : 'M') + X(d).toFixed(1) + ' ' + Y(f(d)).toFixed(1); return s; };
const band = () => { let u = '', l = ''; for (let d = 0; d <= 28; d += 0.5) { const e = exp(d), b = 0.8 + 0.25 * e; u += (d ? 'L' : 'M') + X(d).toFixed(1) + ' ' + Y(e + b).toFixed(1); l = 'L' + X(d).toFixed(1) + ' ' + Y(Math.max(0, e - b)).toFixed(1) + l; } return u + l + 'Z'; };
const DOTS = [[60, 150, 0], [140, 60, 1.2], [230, 120, .6], [300, 70, 2], [350, 160, 1.6], [110, 190, 2.4]];

export default function HeroArt() {
  const t = 14;
  return (
    <svg className="heroart" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="ha-glow"><stop offset="0" stopColor="#5FD0DC" stopOpacity=".55" /><stop offset="1" stopColor="#5FD0DC" stopOpacity="0" /></radialGradient>
        <linearGradient id="ha-me" x1="0" x2="1"><stop offset="0" stopColor="#5FD0DC" stopOpacity=".2" /><stop offset=".6" stopColor="#5FD0DC" /><stop offset="1" stopColor="#9FE7EE" /></linearGradient>
      </defs>
      <circle className="ha-glow" cx={X(t)} cy={Y(me(t))} r="70" fill="url(#ha-glow)" />
      <path className="ha-band" d={band()} fill="rgba(255,255,255,.07)" />
      <path className="ha-exp" d={line(exp)} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" strokeDasharray="4 4" />
      <path className="ha-me" pathLength="1" d={line(me, t)} fill="none" stroke="url(#ha-me)" strokeWidth="3" strokeLinecap="round" />
      <path className="ha-proj" d={line(me, 28, t)} fill="none" stroke="#5FD0DC" strokeOpacity=".5" strokeWidth="2" strokeDasharray="1.5 4" strokeLinecap="round" />
      <circle className="ha-today" cx={X(t)} cy={Y(me(t))} r="6" fill="#fff" />
      {DOTS.map(([x, y, d], i) => <circle key={i} className="ha-dot" style={{ animationDelay: d + 's' }} cx={x} cy={y} r={i % 2 ? 2 : 3} fill="#5FD0DC" opacity=".35" />)}
    </svg>
  );
}
