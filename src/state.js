/* What is stored on a phone can be old, cut short or edited. Anything with the wrong shape falls back to a safe default;
   a plan with a damaged date is dropped whole, because half a plan could say yes too early. */
import { PERS, WI_T } from './data.js';
const obj = v => !!v && typeof v === 'object' && !Array.isArray(v), str = v => typeof v === 'string', strs = v => Array.isArray(v) && v.every(str);
const vals = (o, ok) => Object.fromEntries(Object.entries(o).filter(([, v]) => ok(v)));
export function validPlan(c) {
  const f = obj(c) && c.fields;
  return !!f && str(c.base) && Object.hasOwn(PERS, c.base) && obj(c.over) && Object.values(c.over).every(d => d === null || (Number.isInteger(d) && d >= 0 && d <= 999))
    && str(f.name) && !!f.name && str(f.proc) && ['fitz', 'goal'].every(k => f[k] == null || str(f[k])) && obj(f.event) && Number.isFinite(f.event.day) && str(f.event.label)
    && strs(f.clinic) && f.clinic.length > 0 && (c.seal == null || (obj(c.seal) && str(c.seal.words)));
}
/* Same keys and same kinds of value as the defaults, one level at a time. */
function like(v, d) {
  if (!obj(v)) return d;
  const o = { ...d, ...v };
  for (const k in d) if (d[k] !== null && (typeof o[k] !== typeof d[k] || Array.isArray(o[k]) !== Array.isArray(d[k]) || o[k] === null || (typeof o[k] === 'number' && !Number.isFinite(o[k])))) o[k] = d[k];
  return o;
}
export function repair(s, INIT) {
  const o = like(s, INIT), had = s && s.custom != null;
  o.ob = like(o.ob, INIT.ob); o.priv = like(o.priv, INIT.priv);
  if (o.ob.owned != null && !strs(o.ob.owned)) o.ob.owned = null;
  if (o.ob.parsed != null && !(Array.isArray(o.ob.parsed) && o.ob.parsed.every(x => obj(x) && str(x.id) && str(x.lab)))) o.ob.parsed = null;
  if (!strs(o.ob.sens)) o.ob.sens = [];
  if (!['red', 'com'].includes(o.metric)) o.metric = INIT.metric;
  if (!WI_T.some(x => x.id === o.wi)) o.wi = INIT.wi;
  if (o.custom != null && !validPlan(o.custom)) o.custom = null;
  if (had && !o.custom && s.pid === 'custom') { o.pid = 'maya'; o.screen = 'start'; o.notice = 'Your saved plan was damaged, so we did not use it. Open your clinic\'s link again.'; }
  o.feelBy = vals(o.feelBy, v => ['calm', 'same', 'worse'].includes(v));
  for (const k of ['flagsBy', 'qBy']) o[k] = vals(o[k], strs);
  for (const k of ['doneBy', 'adjBy', 'teachBy', 'over']) o[k] = vals(o[k], v => v == null ? k === 'adjBy' : obj(v));
  return o;
}
