import React, { useState } from 'react';

/* Illustration, not a result: how learning across clinics (federated averaging, as in NVIDIA FLARE) would narrow the
   usual band for each skin type. Clinic sizes are made up; the band's uncertainty shrinks with 1/√n, standard arithmetic.
   Photos and check-ins never leave a clinic; only model updates travel. */
export const CLINICS = [
  [48, 22, 5], [35, 30, 9], [60, 12, 2], [22, 26, 14], [40, 18, 4], [18, 34, 20],
  [55, 15, 3], [30, 28, 11], [26, 20, 8], [44, 16, 6], [20, 31, 17], [38, 24, 7],
]; // recoveries per clinic: [Fitzpatrick I-III, IV-V, VI]
export const TYPES = ['I–III', 'IV–V', 'VI'];
export function uncertainty(k) {
  const n = [0, 1, 2].map(t => CLINICS.slice(0, k).reduce((s, c) => s + c[t], 0));
  return n.map(x => (x ? 1 / Math.sqrt(x) : 1)); // relative band uncertainty
}
export default function FedSim() {
  const [k, setK] = useState(1), u = uncertainty(k), u1 = uncertainty(1), max = Math.max(...u1);
  const n = [0, 1, 2].map(t => CLINICS.slice(0, k).reduce((s, c) => s + c[t], 0));
  return (
    <div className="fedsim">
      <label className="fs-k">Clinics learning together: <b>{k}</b>
        <input type="range" min="1" max={CLINICS.length} value={k} onChange={e => setK(+e.target.value)} aria-label="Number of clinics" /></label>
      {TYPES.map((t, i) => (
        <div className="fs-row" key={t}>
          <span className="fs-t">Fitzpatrick {t}<small>{n[i]} recoveries</small></span>
          <span className="fs-bar"><i style={{ width: (u[i] / max) * 100 + '%' }} /></span>
          <span className="fs-v">±{Math.round(u[i] * 100)}%</span>
        </div>))}
      <p className="note">Shorter bar = a more precise usual band for that skin type. Deep skin starts with the fewest recoveries, so it gains the most when clinics join. Shared between clinics: model updates only. Shared photos: 0. Simulation with made-up clinic sizes; designed, not built.</p>
    </div>
  );
}
