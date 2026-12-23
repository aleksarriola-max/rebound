import React, { useState } from 'react';
import { OUTCOMES, maybeSerious, reportText } from '../report.js';
import { urgentOf, URGENT_SAY, URGENT_CALL } from '../safety.js';

export default function Report({ c, S, go, copyText }) {
  const [pid, setPid] = useState(''), [other, setOther] = useState(''), [out, setOut] = useState([]), [start, setStart] = useState(''), [still, setStill] = useState(true), [words, setWords] = useState(''), [proc, setProc] = useState(false);
  const p = c.SHELF.find(x => x.id === pid), serious = maybeSerious(out), urgent = out.includes('hospital') ? 'emergency' : urgentOf(words);
  const text = reportText({ product: p ? p.name : other, brand: p ? p.brand : '', outcomes: out, start, still, words, c, day: S.day, shareProc: proc });
  const ready = (p || other.trim()) && out.length;
  return (<>
    <button className="back" onClick={() => go('more')}>‹ More</button>
    <section className="card"><h2>A problem with a product</h2>
      <p className="sub">Your skin comes first: stop using it and tell your clinic. This page writes the message for the company that makes it. You send it; REBOUND does not.</p>
      <label className="sub" htmlFor="rp">Product</label>
      <select id="rp" value={pid} onChange={e => setPid(e.target.value)}><option value="">Another product</option>{c.SHELF.map(x => <option key={x.id} value={x.id}>{x.brand} · {x.name}</option>)}</select>
      {!pid && <input type="text" aria-label="Name of the product" placeholder="Brand and name, as on the package" maxLength={80} value={other} onChange={e => setOther(e.target.value)} style={{ marginTop: 8 }} />}
      <p className="sub" style={{ margin: '14px 0 4px' }}>What happened?</p>
      {OUTCOMES.map(o => <label className="checkline" key={o.k}><input type="checkbox" checked={out.includes(o.k)} onChange={e => setOut(e.target.checked ? [...out, o.k] : out.filter(k => k !== o.k))} /> {o.t}</label>)}
      <div className="toggles"><label>Started on <input type="date" className="dayin" style={{ width: 'auto' }} value={start} onChange={e => setStart(e.target.value)} /></label><label><input type="checkbox" checked={still} onChange={e => setStill(e.target.checked)} /> Still happening</label></div>
      <textarea aria-label="In my own words" placeholder="In my own words (optional)" maxLength={600} value={words} onChange={e => setWords(e.target.value)} /></section>
    {urgent && <section className="card alert" role="alert"><p>{URGENT_SAY[urgent].en}</p><div className="btns">{URGENT_CALL[urgent].en.map(([h, l], k) => <a key={h} className={'cta' + (k ? ' sec' : '')} href={h}>{l}</a>)}</div></section>}
    {serious && !urgent && <section className="card alert" role="status"><h2>Talk to your clinic today</h2><p>What you ticked is on the list of outcomes the law counts as serious. The company has to look into it, and in the US it has 15 business days to tell the FDA.</p><button className="cta" onClick={() => go('passport')}>My summary for the clinic</button></section>}
    <section className="card"><h2>The message</h2><pre className="sum">{text}</pre>
      <label className="checkline"><input type="checkbox" checked={proc} onChange={e => setProc(e.target.checked)} /> Say which procedure I had, and when</label>
      <button className="cta" disabled={!ready} onClick={() => copyText(text, 'Message copied')}>Copy the message</button>
      <p className="note">Send it to the contact printed on the package. You can also report it yourself: in the US, to the <a href="https://www.fda.gov/cosmetics/cosmetics-laws-regulations/modernization-cosmetics-regulation-act-2022-mocra" target="_blank" rel="noreferrer">FDA</a>; in the EU, to your country's health authority. Nothing on this page is stored or sent. This is information, not legal advice.</p></section>
  </>);
}
