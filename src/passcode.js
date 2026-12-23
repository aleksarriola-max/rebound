/* Passport link codes. A code holds only: which demo base, recovery day, what the person chose to share,
   an expiry and, for people who set up their own passport, their confirmed pause days. No names, ratings or photos.
   Format: p.day.flags.expiry[.overrides]   p = m | j | cm | cj   overrides like r28a21b21p21 */
const PIDS = { maya: 'm', jordan: 'j', samuel: 's' };
const BACK = { m: 'maya', j: 'jordan', s: 'samuel' };
const OV = { ret: 'r', aha: 'a', bha: 'b', bpo: 'p' };
const VO = { r: 'ret', a: 'aha', b: 'bha', p: 'bpo' };
export function makeCode(pid, custom, day, priv, now = Date.now()) {
  const f = (priv.checkins ? 1 : 0) | (priv.shelf ? 2 : 0);
  const exp = Math.floor(now / 1000 + priv.days * 86400).toString(36);
  if (pid === 'custom' && custom) {
    const ov = Object.entries(custom.over || {}).filter(([k, v]) => OV[k] && Number.isFinite(v)).map(([k, v]) => OV[k] + Math.round(v)).join('');
    return `c${PIDS[custom.base] || 'm'}.${day}.${f}.${exp}${ov ? '.' + ov : ''}`;
  }
  return `${PIDS[pid] || 'm'}.${day}.${f}.${exp}`;
}
export function readCode(code, now = Date.now()) {
  const m = /^(c?)([mjs])\.(\d{1,2})\.([0-3])\.([0-9a-z]{1,8})(?:\.((?:[rabp]\d{1,3}){1,4}))?$/.exec(code || '');
  if (!m) return { ok: false, why: 'invalid' };
  const day = Math.min(14, Math.max(1, +m[3])), f = +m[4], exp = parseInt(m[5], 36) * 1000;
  if (exp < now) return { ok: false, why: 'expired' };
  const out = { ok: true, pid: BACK[m[2]], day, priv: { checkins: !!(f & 1), shelf: !!(f & 2) }, exp };
  if (m[1]) {
    const over = {};
    for (const [, k, v] of (m[6] || '').matchAll(/([rabp])(\d{1,3})/g)) if (+v >= 1) over[VO[k]] = Math.min(120, +v);
    out.custom = { base: out.pid, over };
  }
  return out;
}
export const shareUrl = code => `${typeof location !== 'undefined' ? location.origin : 'https://rebound-8xg.pages.dev'}/?scan=${code}`;
