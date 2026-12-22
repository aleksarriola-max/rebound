import React, { useState } from 'react';
import Chart from './Chart.jsx';
import { FRAMES, frameUrl } from './HealSequence.jsx';

/* The one scene: the person makes Maya's call and sees what it costs. Every number comes from her plan and the
   demo model (whatIf); nothing here is written by hand. */
const frameOfDay = d => Math.max(0, Math.min(FRAMES - 1, Math.round((d / 28) * (FRAMES - 1))));

export function sceneOf(c) {
  const day = 9, it = c.WI.find(x => x.id === 'aha'), w = c.whatIf(it, day);
  const wait = Math.round(w.s0), use = Math.round(w.s1);
  return { day, it, w, until: it.min, wait, use, extra: use - wait, event: c.EVENT, frames: { wait: frameOfDay(it.min), use: frameOfDay(it.min - (use - wait)) } };
}

export default function TheCall({ c, initial = null, onAsk, onOpen }) {
  const [pick, setPick] = useState(initial);
  const s = sceneOf(c), { fmt } = c, margin = s.event.day - s.wait;
  const who = s.it.src === 'clinician' ? 'her clinician' : "REBOUND's demo rule";
  return (
    <section className={'card thecall' + (pick ? ' decided' : '')} aria-live="polite">
      <p className="eyebrow">Your call</p>
      <p className="scene">Maya had a skin procedure at a clinic {s.day} days ago. Her skin still feels warm. A friend says her glycolic serum will fade her marks faster.</p>
      <h2>Tonight, should she use it?</h2>
      <div className="callbtns" role="group" aria-label="Make Maya's call">
        <button className={'cta ' + (pick === 'use' ? 'dark' : 'sec')} aria-pressed={pick === 'use'} onClick={() => setPick('use')}>Use it tonight</button>
        <button className={'cta ' + (pick === 'wait' ? 'dark' : 'sec')} aria-pressed={pick === 'wait'} onClick={() => setPick('wait')}>Wait</button>
      </div>
      {pick && (
        <div className="consequence">
          <p className="big">{pick === 'use' ? `That costs her ${s.extra} days.` : `Good call. Waiting saves her ${s.extra} days.`}</p>
          <p className="sub">Use it tonight: her skin settles around day {s.use}. Wait: around day {s.wait}, {margin} days before her {s.event.label.toLowerCase()}.</p>
          <div className="pair">
            <figure className={pick === 'wait' ? 'on' : ''}><img src={frameUrl(s.frames.wait)} alt={`Day ${s.until} if she waits: calmer skin`} /><figcaption>Day {s.until} if she waits</figcaption></figure>
            <figure className={pick === 'use' ? 'on' : ''}><img src={frameUrl(s.frames.use)} alt={`Day ${s.until} if she uses it tonight: still healing`} /><figcaption>Day {s.until} if she uses it tonight</figcaption></figure>
          </div>
          <Chart c={c} m="red" day={s.day} extra={[{ fn: s.w.fn, c: '#C9455E', dash: 1, k: 'If tonight' }, { fn: s.w.base, c: '#1B7F54', k: 'If she waits' }]} cost={{ today: s.w.fn, wait: s.w.base, label: `+${s.extra} days` }} />
          <div className="contrast">
            <div><b>Without REBOUND</b><p>A typical paper sheet (example): “Avoid strong products until your skin has healed.” Healed when? She has to guess.</p></div>
            <div><b>With REBOUND</b><p>Glycolic: not before day {s.until} ({fmt(s.until)}), set by {who}. Tonight: gentle cleanser, balm, nothing new.</p></div>
          </div>
          <p className="note">Images and day counts come from the demo model, not from a medical image or a clinical estimate. The answer itself is {who}'s date.</p>
          <div className="btns">
            {onAsk && <button className="cta" onClick={onAsk}>Ask your own question</button>}
            {onOpen && <button className="cta sec" onClick={onOpen}>Open Maya's app</button>}
            <button className="linkbtn" onClick={() => setPick(null)}>Make the call again</button>
          </div>
        </div>
      )}
    </section>
  );
}
