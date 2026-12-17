/* Passport link codes. A code holds only: demo persona, recovery day, what the person chose to share,
   and an expiry. No names, no ratings, no photos. Format: pid.day.flags.expiry(base36 seconds) */
const PIDS = { maya: 'm', jordan: 'j' };
const BACK = { m: 'maya', j: 'jordan' };
export function makeCode(pid, base, day, priv, now = Date.now()) {
  const p = PIDS[pid] || PIDS[base] || 'm';
  const f = (priv.checkins ? 1 : 0) | (priv.shelf ? 2 : 0);
  const exp = Math.floor(now / 1000 + priv.days * 86400).toString(36);
  return `${p}.${day}.${f}.${exp}`;
}
export function readCode(code, now = Date.now()) {
  const m = /^([mj])\.(\d{1,2})\.([0-3])\.([0-9a-z]{1,8})$/.exec(code || '');
  if (!m) return { ok: false, why: 'invalid' };
  const day = Math.min(14, Math.max(1, +m[2])), f = +m[3], exp = parseInt(m[4], 36) * 1000;
  if (exp < now) return { ok: false, why: 'expired' };
  return { ok: true, pid: BACK[m[1]], day, priv: { checkins: !!(f & 1), shelf: !!(f & 2) }, exp };
}
export const shareUrl = code => `${typeof location !== 'undefined' ? location.origin : 'https://rebound-8xg.pages.dev'}/?scan=${code}`;
