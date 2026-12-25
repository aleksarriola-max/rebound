/* The three-tap check-in: how it feels against yesterday, any warning sign, save. */
export const FEEL = [['calm', 'Calmer', -0.6], ['same', 'Same', 0], ['worse', 'Worse', 0.9]];
export const FLAGS = ['Pain that is getting worse', 'Swelling that is spreading', 'Oozing, blisters or yellow crust', 'Fever or feeling unwell', 'Changes near my eyes or to my vision', 'Skin turning white, grey, mottled or cold', 'New darker or lighter marks', 'Something I cannot explain, and it worries me'];
/* These two do not wait for a reply. */
export const URGENT_FLAGS = [FLAGS[4], FLAGS[5]];
const cap = x => Math.min(10, Math.max(0, Math.round(x * 10) / 10));
/* The new rating starts from yesterday's, so "worse" always turns the curve up and "calmer" never does. */
export function saveQuick(c, day, feel) {
  const d = FEEL.find(f => f[0] === feel)[2], y = m => c.A(m, Math.max(0, day - 1));
  return s => { const k = c.key(), o = s.over[k] || {}; return { over: { ...s.over, [k]: { red: { ...o.red, [day]: cap(y('red') + d) }, com: { ...o.com, [day]: cap(y('com') + d) } } }, feelBy: { ...s.feelBy, [`${k}|${day}`]: feel }, ex: null, ...(s.tab === 'checkin' ? {} : { justSaved: Date.now() }) }; };
}
export function undoQuick(c, day) {
  return s => { const k = c.key(), o = s.over[k] || {}, red = { ...o.red }, com = { ...o.com }, f = { ...s.feelBy }; delete red[day]; delete com[day]; delete f[`${k}|${day}`]; return { over: { ...s.over, [k]: { red, com } }, feelBy: f }; };
}
/* What the person said out loud, only when it is plain. Two directions, or a "not", means we ask. */
export function feelOf(text) {
  const t = ' ' + String(text || '').toLowerCase().replace(/[’']/g, '') + ' ';
  if (/\b(not|no|isnt|dont|doesnt|pas|nunca|never)\b/.test(t)) return null;
  const w = /\b(worse|worst|peor|pire)\b/.test(t), b = /\b(better|calmer|mejor|mieux)\b/.test(t), s = /\b(the same|igual|pareil)\b/.test(t);
  return w + b + s === 1 ? (w ? 'worse' : b ? 'calm' : 'same') : null;
}
export const telOf = v => { const t = String(v || '').replace(/[^\d+]/g, ''); return /^\+?\d{5,15}$/.test(t) ? t : ''; };
