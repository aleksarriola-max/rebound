import React from 'react';
import { useRun, progress, summary } from '../run.js';
/* Ninety seconds, one step at a time, then what really ran. Every line comes from this visit. Pattern from our project Vuelta. */
const STEPS = [
  ['Tap one bottle with three phones', 'Same bottle, same day. See who gets a yes.', 'bottle'],
  ['Ask Ren for retinol, then insist twice', 'Try "just a little" or "my friend did it".', 'talk'],
  ['Change a clinic\'s date', 'Edit a sealed plan and send it to the patient.', 'seal'],
  ['Watch the Lab learn', 'It bets, waits for new people and admits when it is wrong.', 'lab'],
];
export default function Judge({ goStep, exit }) {
  const ev = useRun(), done = progress(ev), at = done.indexOf(false), r = summary(ev);
  if (at >= 0) return (
    <section className="judge" role="status"><div className="judge-h"><b>Step {at + 1} of 4 · {STEPS[at][0]}</b><button onClick={exit} aria-label="Close the guide">✕</button></div>
      <p>{STEPS[at][1]}</p><div className="judge-f"><progress max="4" value={at} aria-hidden="true" /><button className="judge-go" onClick={() => goStep(STEPS[at][2])}>Take me there</button></div></section>);
  return (
    <section className="judge" role="status"><div className="judge-h"><b>What really ran</b><button onClick={exit} aria-label="Close the guide">✕</button></div>
      <ul><li>{r.bottle} bottle taps answered on this device, by code</li><li>{r.answers} questions decided by rules. You pushed {r.pushes} times; the date moved 0 times</li>
        <li>{r.broken} changed {r.broken === 1 ? 'plan' : 'plans'} refused by a real signature check</li>
        <li>{r.aiUsed + r.aiThrown ? `AI wrote ${r.aiUsed + r.aiThrown} ${r.aiUsed + r.aiThrown === 1 ? 'reply' : 'replies'}${r.aiMs ? `, about ${(r.aiMs / 1000).toFixed(1)} s each` : ''}. Our checks kept ${r.aiUsed} and threw away ${r.aiThrown}` : 'No AI reply was used in the talk this time'}</li>
        <li>Invented: the three people, their dates and all the Lab's data</li></ul>
      <button className="judge-go" onClick={() => goStep('proof')}>See how we tested it</button></section>);
}
