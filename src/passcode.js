/* Passport link codes. A code holds only: which demo base, recovery day, what the person chose to share,
   an expiry and, for people who set up their own passport, their confirmed pause days. No names, ratings or photos.
   Format: p.day.flags.expiry[.overrides][.qN][.tDATE]-check   qN = procedure   tDATE = the day of the procedure   check = three characters, so a link cut
   short or mistyped is refused instead of read with another date.
     p = m | j | cm | cj   overrides like r28a21b21p21, 0 = named by the clinic but the date is not known */
const PIDS = { maya: 'm', jordan: 'j', samuel: 's' };
const BACK = { m: 'maya', j: 'jordan', s: 'samuel' };
const OV = { ret: 'r', aha: 'a', bha: 'b', bpo: 'p' };
const VO = { r: 'ret', a: 'aha', b: 'bha', p: 'bpo' };
const PROCS = ['Microneedling', 'Fractional laser', 'Chemical peel', 'Injectable'];
export function checkOf(t) { let h = 2166136261; for (const ch of t) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return (h % 46656).toString(36).padStart(3, '0'); }
const seal = t => t + '-' + checkOf(t);
export function makeCode(pid, custom, day, priv, now = Date.now()) {
  const f = (priv.checkins ? 1 : 0) | (priv.shelf ? 2 : 0);
  const exp = Math.floor(now / 1000 + priv.days * 86400).toString(36);
  if (pid === 'custom' && custom) {
    const ov = Object.entries(custom.over || {}).filter(([k, v]) => OV[k]).map(([k, v]) => OV[k] + (Number.isFinite(v) && v >= 1 ? Math.min(999, Math.round(v)) : 0)).join('');
    const q = PROCS.indexOf(custom.fields && custom.fields.proc);
    return seal(`c${PIDS[custom.base] || 'm'}.${day}.${f}.${exp}${ov ? '.' + ov : ''}${q >= 0 ? '.q' + q : ''}${/^\d{4}-\d\d-\d\d$/.test(custom.start || '') ? '.t' + (Date.parse(custom.start) / 864e5).toString(36) : ''}`);
  }
  return seal(`${PIDS[pid] || 'm'}.${day}.${f}.${exp}`);
}
export function readCode(code, now = Date.now()) {
  const cut = String(code || '').lastIndexOf('-'), body = cut > 0 ? code.slice(0, cut) : '';
  const m = /^(c?)([mjs])\.(\d{1,2})\.([0-3])\.([0-9a-z]{1,8})(?:\.((?:[rabp]\d{1,3}){1,4}))?(?:\.q([0-3]))?(?:\.t([0-9a-z]{3,4}))?$/.exec(body);
  if (!m || checkOf(body) !== code.slice(cut + 1)) return { ok: false, why: 'invalid' };
  const day = Math.min(14, Math.max(1, +m[3])), f = +m[4], exp = parseInt(m[5], 36) * 1000;
  if (exp < now) return { ok: false, why: 'expired' };
  const out = { ok: true, pid: BACK[m[2]], day, priv: { checkins: !!(f & 1), shelf: !!(f & 2) }, exp };
  if (m[1]) {
    const over = {};
    for (const [, k, v] of (m[6] || '').matchAll(/([rabp])(\d{1,3})/g)) over[VO[k]] = +v || null;
    out.custom = { base: out.pid, over, ...(m[7] ? { proc: PROCS[+m[7]] } : {}), ...(m[8] ? { start: new Date(parseInt(m[8], 36) * 864e5).toISOString().slice(0, 10) } : {}) };
  }
  return out;
}
export const shareUrl = code => `${typeof location !== 'undefined' ? location.origin : 'https://rebound-8xg.pages.dev'}/?scan=${code}`;
