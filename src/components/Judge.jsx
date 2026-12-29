import React from 'react';
import { useRun, progress, summary } from '../run.js';
/* Ninety seconds, one step at a time, then what really ran. Every line comes from this visit. Pattern from our project Vuelta. */
const STEPS = [
  ['Tap one bottle with three phones', 'Same bottle, same day. See who gets a yes.', 'bottle'],
  ['Make tomorrow worse', 'Press "What if tomorrow is worse?" and see who it sends her to.', 'day'],
  ['Turn a clinic sheet into a plan', 'Use the sample sheet, then press "Read the dates".', 'paper'],
];
export default function Judge({ goStep, exit }) {
  const ev = useRun(), done = progress(ev), at = done.indexOf(false), r = summary(ev);
  if (at >= 0) return (
    <section className="judge" role="status"><div className="judge-h"><b>Step {at + 1} of 3 · {STEPS[at][0]}</b><button onClick={exit} aria-label="Close the guide">✕</button></div>
      <p>{STEPS[at][1]}</p><div className="judge-f"><progress max="3" value={at} aria-hidden="true" /><button className="judge-go" onClick={() => goStep(STEPS[at][2])}>Take me there</button></div></section>);
  return (
    <section className="judge" role="status"><div className="judge-h"><b>What really ran</b><button onClick={exit} aria-label="Close the guide">✕</button></div>
      <ul><li>{r.bottle} bottle taps answered on this device, by code</li>{r.answers > 0 && <li>{r.answers} questions decided by rules. You pushed {r.pushes} times; the date moved 0 times</li>}
        {r.broken > 0 && <li>{r.broken} changed {r.broken === 1 ? 'plan' : 'plans'} refused by a real signature check</li>}
        <li>The clinic sheet's dates were checked by code before you could use them</li>
        {r.aiUsed + r.aiThrown > 0 && <li>{`AI wrote ${r.aiUsed + r.aiThrown} ${r.aiUsed + r.aiThrown === 1 ? 'reply' : 'replies'}${r.aiMs ? `, about ${(r.aiMs / 1000).toFixed(1)} s each` : ''}. Our checks kept ${r.aiUsed} and threw away ${r.aiThrown}`}</li>}
        <li>Invented: the three people, their dates and the sample sheet</li></ul>
      <button className="judge-go" onClick={() => goStep('proof')}>See how we tested it</button></section>);
}
