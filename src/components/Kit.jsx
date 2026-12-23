import React from 'react';
/* The four jobs of the first weeks. If the shelf already covers them, the honest answer is: buy nothing. */
export const JOBS = [['cl', 'Clean gently'], ['mo', 'Moisturise'], ['cica', 'Protect the barrier at night'], ['spf', 'Sunscreen, every morning']];
export const kitOf = c => JOBS.map(([id, job]) => ({ id, job, own: c.SHELF.find(p => p.id === id) || null }));
export default function Kit({ c, S }) {
  const k = kitOf(c), miss = k.filter(x => !x.own), later = c.SHELF.filter(p => !p.ask && p.from > S.day);
  return (
    <section className="card"><h2>Do I need to buy anything?</h2>
      <p style={{ margin: '4px 0 10px' }}><b>{miss.length ? `Maybe ${miss.length === 1 ? 'one thing' : miss.length + ' things'}.` : 'No. You already have what these weeks need.'}</b> {later.length > 0 && `${later.length} of your products are waiting for their day; opening them sooner does not help.`}</p>
      <details open={miss.length > 0}><summary>See the four basics</summary><div className="list">{k.map(x => <div className="row" key={x.id}><div className="t"><b>{x.job}</b><span>{x.own ? `${x.own.brand} ${x.own.name.replace(/\s*\(.*\)$/, '')}` : 'Not on your shelf. Ask your clinic what they suggest before you buy.'}</span></div><span className={'pill ' + (x.own ? 'go' : 'ask')}>{x.own ? 'Have it' : 'Missing'}</span></div>)}</div></details>
      <p className="note">Recovery kits often include products with a later date on your plan, such as vitamin C. Check any kit here first. Demo rules.</p></section>
  );
}
