/* Does the check-in photo comparison see the same change on every skin tone?  node eval/photo-tones.mjs
   Drawn patches, not people. Skin base colours are illustrative. More blood under the skin absorbs green and blue light, so the same
   change is applied to every tone as the same share of light lost. Light, white balance and camera noise change between the two photos. */
import { labWarm, warmOf, WARM_LIMIT } from '../src/photoCompare.js';
export const TONES = { I: [244, 214, 196], II: [232, 196, 172], III: [212, 170, 140], IV: [176, 128, 96], V: [128, 86, 62], VI: [80, 54, 42] };
const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }, enc = c => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const lcg = s => () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
const W = 48, H = 64;
function photo(base, k, r) {
  const g = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.28318 * r()), light = 0.75 + r() * 0.35, wb = [1 + 0.03 * g(), 1, 1 + 0.03 * g()], d = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = Math.abs(x - W / 2) < W * 0.17 && Math.abs(y - H / 2) < H * 0.17, i = (y * W + x) * 4;
    [1 - 0.1 * k, 1 - k, 1 - 0.8 * k].forEach((q, j) => { d[i + j] = enc(Math.min(1, lin(base[j]) * light * wb[j] * (c ? q : 1))) + 3 * g(); }); d[i + 3] = 255; }
  return d;
}
export function run(n = 300, change = 0.15, how = warmOf, limit = WARM_LIMIT) {
  const out = {};
  for (const [t, base] of Object.entries(TONES)) { const r = lcg(7 + t.length * 31 + base[0]); let hit = 0, cry = 0; for (let i = 0; i < n; i++) { const a = how(photo(base, 0.1, r), W, H); if (how(photo(base, 0.1 + change, r), W, H) - a > limit) hit++; if (how(photo(base, 0.1, r), W, H) - a > limit) cry++; } out[t] = { seen: Math.round(hit / n * 100), falseAlarm: Math.round(cry / n * 100) }; }
  return out;
}
if (process.argv[1] && process.argv[1].endsWith('photo-tones.mjs')) for (const [name, how, limit] of [['first version', labWarm, 2], ['now', warmOf, WARM_LIMIT]]) for (const change of [0.05, 0.1, 0.15]) console.log(name, 'change', change, JSON.stringify(run(100, change, how, limit)));
