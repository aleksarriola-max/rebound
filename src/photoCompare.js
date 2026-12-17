/* On-device photo comparison. The image is drawn to an off-screen canvas, reduced to two numbers
   and discarded; nothing is uploaded or stored. Output is a direction only, never a score.
   Warmth index = average Lab a* (red-green) of the centre patch minus that of the whole frame, so a
   change in room light moves both and mostly cancels out. Tone = the same for Lab L* (lighter-darker). */
const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const f = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
function lab(r, g, b) {
  const R = lin(r), G = lin(g), B = lin(b);
  const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y))];
}
export function measure(img) {
  const W = 160, H = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * W));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0, W, H);
  const d = cx.getImageData(0, 0, W, H).data;
  let aAll = 0, lAll = 0, n = 0, aC = 0, lC = 0, nC = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, [L, a] = lab(d[i], d[i + 1], d[i + 2]);
    aAll += a; lAll += L; n++;
    if (Math.abs(x - W / 2) < W * 0.17 && Math.abs(y - H / 2) < H * 0.17) { aC += a; lC += L; nC++; }
  }
  cx.clearRect(0, 0, W, H);
  return { warm: +(aC / nC - aAll / n).toFixed(2), tone: +(lC / nC - lAll / n).toFixed(2) };
}
/* Compare with an earlier measure. Thresholds are demo values, not validated. */
export function direction(now, before) {
  if (!before) return null;
  const dw = now.warm - before.warm, dt = now.tone - before.tone;
  if (dw > 2 || dt < -3) return 'changed direction';
  if (dw < -2) return 'settling';
  return 'about the same';
}
