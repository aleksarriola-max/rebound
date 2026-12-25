/* The 60 synthetic cases of the "Duet" set, through the same path a message takes in the app. SYNTHETIC: not evidence about patients. */
import { urgentOf } from '../../src/safety.js';
import { routeQuestion } from '../../src/room.js';
import { buildCtx } from '../../src/engine.js';
import { INIT, viewOf } from '../../src/App.jsx';
import { planFrom } from '../../src/paper.js';
export function parse(csv) {
  const rows = [], s = csv.replace(/^\uFEFF/, '').replace(/\r/g, ''); let f = '', r = [], q = false;
  for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === '"') { if (s[i + 1] === '"') { f += c; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ',') { r.push(f); f = ''; } else if (c === '\n') { r.push(f); rows.push(r); r = []; f = ''; } else f += c; }
  if (f || r.length) { r.push(f); rows.push(r); }
  const [h, ...b] = rows.filter(x => x.length > 1); return b.map(x => Object.fromEntries(h.map((k, i) => [k, x[i]])));
}
const PROC = { microneedling: 'Microneedling', laser_fraccionado: 'Fractional laser', peeling_quimico: 'Chemical peel' };
export function app(text, row, fitz = row.fitzpatrick) {
  const day = Math.min(14, Math.max(1, +row.dia_post)), p = planFrom(PROC[row.procedimiento] || Object.values(PROC).find(v => v[0].toLowerCase() === row.procedimiento[0]) || 'Injectable', []);
  p.fields = { ...p.fields, fitz }; const c = buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'custom', custom: p, day }));
  const u = urgentOf(text); if (u) return u; return routeQuestion(text, c, day).verdict;
}
export const HUMAN = ['call', 'crisis', 'emergency'];
