/* The alignment guide: one small copy of the person's first photo, kept on this phone only if they ask for it. */
const KEY = 'rebound-ghost-v1';
const all = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
export function ghostOf(pk) { const g = all()[pk]; return g && Number.isFinite(g.day) && /^data:image\/jpeg;base64,/.test(g.url || '') ? g : null; }
export function keepGhost(pk, day, url) { try { localStorage.setItem(KEY, JSON.stringify({ ...all(), [pk]: { day, url } })); return true; } catch (e) { return false; } }
export function dropGhost(pk) { try { if (!pk) return localStorage.removeItem(KEY); const o = all(); delete o[pk]; localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* storage blocked */ } }
/* The centre 3:4 crop, so what the frame shows is exactly what is compared. */
export function crop34(w, h) { const k = 3 / 4, cw = Math.min(w, h * k), ch = cw / k; return { x: (w - cw) / 2, y: (h - ch) / 2, w: cw, h: ch }; }
export function frameTo(src, w, h, outW, q) {
  const r = crop34(w, h), cv = document.createElement('canvas'); cv.width = outW; cv.height = Math.round(outW * 4 / 3);
  cv.getContext('2d').drawImage(src, r.x, r.y, r.w, r.h, 0, 0, cv.width, cv.height);
  return cv.toDataURL('image/jpeg', q);
}
