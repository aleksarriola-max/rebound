import React from 'react';
import { tapOf } from '../tap.js';
/* Ren in the app: the same shelf as the story, saying the same thing the tag on the bottle would say today. */
export function RenCard({ c, day, onShelf }) {
  const t = tapOf(c, 'ret', day), st = !t || t.st === 'ask' || t.from == null ? 'ask' : t.st, awake = st === 'go';
  const h = awake ? 'Ren is awake.' : st === 'ask' ? 'Ren is asleep.' : `Ren sleeps ${t.left} more ${t.left === 1 ? 'night' : 'nights'}.`;
  const p = awake ? 'Your date is here. Start slowly, the way your clinic told you.' : st === 'ask' ? 'There is no date for retinoids on your plan. Ask your clinic before you open one.' : `No retinoid tonight. ${t.by === 'clinic' ? 'Your clinic said' : 'Our demo rule says'} day ${t.from}.`;
  return (
    <section className="rencard" data-awake={awake ? '' : undefined}>
      <img src={awake ? '/night/wake.webp' : '/night/sleep.webp'} alt={awake ? 'Ren, an amber bottle, awake with his arms up' : 'Ren, an amber bottle, asleep in a striped nightcap'} width="960" height="720" />
      <div><h2>{h}</h2><p>{p}</p><button className="linkbtn" onClick={onShelf}>And my other products?</button></div>
    </section>);
}
/* One sentence per screen, the first time someone opens it. */
export const GUIDE = {
  today: ['Tonight', 'Two things here: tell me how your skin feels, then see what to put on. That is all for today.'],
  whatif: ['What if', 'Thinking of using something early? Pick it, and see what it could do to your nights before you try.'],
  shelf: ['My shelf', 'Everything you own, sorted by who is awake and who still sleeps. Tap one to see its date.'],
  checkin: ['Check-in', 'Tell me about your skin in your own words, by typing or by voice. If it sounds like one for your clinic, I say so.'],
  more: ['More', 'Everything else lives here. You do not need it to get through tonight.'],
  room: ['Ask the Room', 'Ask anything. You will watch the question go past the rules and your clinic’s dates before you get an answer.'],
};
export function RenGuide({ tab, seen, onOk }) {
  const g = GUIDE[tab]; if (!g || seen) return null;
  return (<section className="renguide" role="note"><img src="/night/face-awake.webp" alt="" width="60" height="60" /><div><p>{g[1]}</p><button onClick={onOk}>Got it</button></div></section>);
}
