/* On-device photo comparison. The image is drawn to an off-screen canvas, reduced to two numbers
   and discarded; nothing is uploaded or stored. Output is a direction only, never a score.
   Warmth = how much more red than green comes back from the centre patch than from the whole frame, so a change in room
   light mostly cancels out. The first version used Lab a* and missed every small change on the deepest skin tone
   (eval/photo-tones.mjs). Tone = the same comparison for Lab L* (lighter-darker). */
const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const f = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
function lab(r, g, b) {
  const R = lin(r), G = lin(g), B = lin(b);
  const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y))];
}
/* Average of any per-pixel number in the centre patch minus the whole frame. */
export function patch(d, W, H, num) {
  let all = 0, n = 0, mid = 0, m = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, v = num(d[i], d[i + 1], d[i + 2]); all += v; n++; if (Math.abs(x - W / 2) < W * 0.17 && Math.abs(y - H / 2) < H * 0.17) { mid += v; m++; } }
  return mid / m - all / n;
}
/* First version: Lab a*. Kept only so the test can show what it missed. */
export const labWarm = (d, W, H) => patch(d, W, H, (r, g, b) => lab(r, g, b)[1]);
/* How much more red light than green comes back, as a ratio. Melanin dims both, so the ratio moves alike on light and deep skin. */
export const ratioWarm = (d, W, H) => patch(d, W, H, (r, g) => 100 * Math.log10((lin(r) + 0.002) / (lin(g) + 0.002)));
export const warmOf = ratioWarm, WARM_LIMIT = 2.5;
export function measure(img) {
  const W = 160, H = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * W));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, W, H);
  const d = cx.getImageData(0, 0, W, H).data;
  const out = { heat: +warmOf(d, W, H).toFixed(2), tone: +patch(d, W, H, (r, g, b) => lab(r, g, b)[0]).toFixed(2) };
  cx.clearRect(0, 0, W, H);
  return out;
}
/* Compare with an earlier measure. Limits are demo values, not validated on people. Measures from the first version have no "heat" and are not compared. */
export function direction(now, before) {
  if (!before || !Number.isFinite(before.heat)) return null;
  const dw = now.heat - before.heat, dt = now.tone - before.tone;
  if (dw > WARM_LIMIT || dt < -3) return 'changed direction';
  if (dw < -WARM_LIMIT) return 'settling';
  return 'about the same';
}
