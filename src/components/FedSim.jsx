import React, { useState } from 'react';
import { PLAIN, BY_PEOPLE } from '../fair.js';

/* What an average hides. Real arithmetic from NVIDIA FLARE jobs on invented people; see nvidia/MEDIDO.md. */
export default function FedSim() {
  const [i, setI] = useState(0), [own, setOwn] = useState(false), T = own ? BY_PEOPLE : PLAIN, [n, light, deep] = T[i], w = x => Math.max(2, x / 5.2 * 100) + '%';
  return (
    <div className="fedsim">
      <label className="fs-k">Clinics learning together: <b>{n}</b>
        <input type="range" min="0" max={PLAIN.length - 1} value={i} onChange={e => setI(+e.target.value)} aria-label="Number of clinics" aria-valuetext={`${n} clinics`} /></label>
      <div className="fs-row"><span className="fs-t">Lighter skin<small>Fitzpatrick I–III, seen everywhere</small></span><span className="fs-bar"><i style={{ width: w(light) }} /></span><span className="fs-v">{light.toFixed(1)} days off</span></div>
      <div className={'fs-row' + (deep > 1 ? ' bad' : '')}><span className="fs-t">Deepest skin<small>Fitzpatrick VI, in 3 clinics</small></span><span className="fs-bar"><i style={{ width: w(deep) }} /></span><span className="fs-v">{deep.toFixed(1)} days off</span></div>
      <div className="chips" role="group" aria-label="How clinics are averaged"><button aria-pressed={!own} onClick={() => setOwn(false)}>Usual average</button><button aria-pressed={own} onClick={() => setOwn(true)}>Count each skin by its own people</button></div>
      <p aria-live="polite" className="fs-say">{own ? 'Each skin type is averaged by how many people of that type a clinic saw. More clinics no longer drown out the few.' : i < 2 ? 'In a small pilot nobody would notice. Add clinics.' : 'More clinics, better average, and the deepest skin gets worse. Clinics that never saw it still vote “no change”.'}</p>
      <p className="note">Days between the learned and the true settling time. Real NVIDIA FLARE 2.9 jobs up to 24 clinics, the same arithmetic above that. Invented people, 20 rounds. With 200 rounds the usual average catches up; at round 20 it already looks finished.</p>
    </div>
  );
}
