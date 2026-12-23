import React, { useEffect, useMemo, useState } from 'react';
import { simulate, table, TOPIC, PROC_OF, SKIN, MIN_GROUP } from '../brandsim.js';
import { addBusinessDays } from '../report.js';

function Bars({ rows }) {
  const max = Math.max(1, ...rows.map(r => r.n || 0));
  return <div className="bbars">{rows.map(r => <div key={r.k} className="bbar"><span>{TOPIC[r.k] || r.k}</span><i><em style={{ width: ((r.n || 0) / max) * 100 + '%' }} /></i><b>{r.n === null ? 'hidden' : r.n}</b></div>)}</div>;
}
const dstr = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export default function Brand({ viewOf, INIT, go }) {
  const all = useMemo(() => simulate(INIT, viewOf), []);
  const [proc, setProc] = useState('all'), [skin, setSkin] = useState(-1);
  const rows = all.filter(r => (proc === 'all' || r.pid === proc) && (skin < 0 || r.skin === skin)), small = rows.length < MIN_GROUP;
  const asked = table(rows, r => r.topic).slice(0, 8), early = table(rows.filter(r => r.verdict === 'wait'), r => r.topic), gaps = table(rows.filter(r => r.topic === 'none'), r => r.q);
  const [real, setReal] = useState(null);
  useEffect(() => { let on = true; fetch('/api/count').then(r => r.json()).then(d => on && setReal(d)).catch(() => on && setReal({ connected: false })); return () => { on = false; }; }, []);
  const rowsOf = o => Object.entries(o || {}).map(([k, n]) => ({ k, n })).sort((a, b) => (b.n || 0) - (a.n || 0));
  const today = new Date(), us = addBusinessDays(today, 15), eu = new Date(today.getTime() + 20 * 864e5);
  return (<>
    <button className="back" onClick={() => go('more')}>‹ More</button>
    <section className="card" style={{ background: '#0E1B2B', color: '#fff', border: 0 }}><p className="eyebrow" style={{ color: '#9FB0C3' }}>Simulation · for L'Oréal's teams</p><h2 style={{ color: '#fff' }}>What the brand sees</h2>
      <p className="sub" style={{ color: '#B9C6D6', margin: 0 }}>Reviews arrive after someone has bought. These are the questions people ask before they open the bottle. Counts only: no names, no photos, no messages.</p></section>
    <section className="card"><p className="note" style={{ marginTop: 0 }}><b>600 invented recoveries.</b> We wrote the questions and how often they come up; the app's real rules answered them. The shape is an example, not a finding.</p>
      <div className="chips" role="group" aria-label="Procedure"><button aria-pressed={proc === 'all'} onClick={() => setProc('all')}>All</button>{Object.entries(PROC_OF).map(([k, l]) => <button key={k} aria-pressed={proc === k} onClick={() => setProc(k)}>{l}</button>)}</div>
      <div className="chips" role="group" aria-label="Skin type" style={{ marginTop: 6 }}><button aria-pressed={skin < 0} onClick={() => setSkin(-1)}>All skin types</button>{SKIN.map((s, i) => <button key={s} aria-pressed={skin === i} onClick={() => setSkin(i)}>Fitzpatrick {s}</button>)}</div>
      <p className="sub" aria-live="polite" style={{ marginTop: 10 }}>{small ? `Fewer than ${MIN_GROUP} people: nothing is shown.` : `${rows.length} recoveries`}</p></section>
    {!small && <>
      <section className="card"><p className="eyebrow">Consumer insight</p><h2>What do people ask about?</h2><Bars rows={asked} /><p className="note"><b>What it is for:</b> the words on the package and the first lines of an aftercare page.</p></section>
      <section className="card"><p className="eyebrow">Education and medical team</p><h2>What do they reach for too early?</h2><Bars rows={early} /><p className="note"><b>What it is for:</b> telling clinics and pharmacies which date to say out loud. Each one of these was answered "not yet".</p></section>
      <section className="card"><p className="eyebrow">Research and product</p><h2>What did REBOUND have no rule for?</h2><Bars rows={gaps} /><p className="note"><b>What it is for:</b> questions without an answer are where a study, a guide or a product is missing. REBOUND says "ask your clinic" instead of guessing.</p><button className="cta" onClick={() => go('lab')}>Open the Lab: what should we make next?</button></section></>}
    <section className="card"><p className="eyebrow">Real counts</p><h2>From people who said yes</h2>
      {!real ? <p className="sub">Looking…</p> : !real.connected ? <p className="sub">The store for real counts is not connected yet, so nothing is being kept.</p> : !real.enough ? <p className="sub">Connected. Fewer than {MIN_GROUP} questions so far, so nothing is shown.</p>
        : <><p className="sub">About {real.total} questions, rounded down.</p><Bars rows={rowsOf(real.topic)} /><h3>Asked too early</h3><Bars rows={rowsOf(real.early)} /></>}
      <p className="note">Only from a person's own plan, never from the demo people, and only after they turn it on.</p></section>
    <section className="card"><p className="eyebrow">Product safety</p><h2>If someone reports a problem today</h2>
      <div className="list"><div className="row"><div className="t"><b>United States, by {dstr(us)}</b><span>15 business days to send a serious report to the FDA. Weekends are skipped here; public holidays are not.</span></div></div><div className="row"><div className="t"><b>European Union, without delay</b><span>Guidance gives 20 calendar days at the latest: {dstr(eu)}.</span></div></div></div>
      <p className="note">The clock starts when the company learns of it, so a message lost in a chat is a risk. REBOUND helps the person write one complete message and send it. Whether it is serious is for the company to decide. Sources: <a href="https://www.fda.gov/cosmetics/cosmetics-laws-regulations/modernization-cosmetics-regulation-act-2022-mocra" target="_blank" rel="noreferrer">FDA</a>, <a href="https://www.raps.org/resource/new-eu-regulation-on-postmarketing-surveillance-of.html" target="_blank" rel="noreferrer">RAPS on Regulation 1223/2009</a>. Not legal advice.</p>
      <button className="cta sec" onClick={() => go('report')}>See what the person fills in</button></section>
    <section className="card"><p className="eyebrow">Data and privacy</p><h2>What the brand never sees</h2><ul style={{ margin: '6px 0', paddingLeft: 20 }}><li>Who asked, their photos, or what they typed</li><li>Any group under {MIN_GROUP} people, nor the next smallest one if hiding a single number would give it away</li><li>Warning signs, emergencies or pregnancy questions, not even as a number</li></ul><p className="note">The yes is off by default and asked in plain words. Before real use, a privacy review has to confirm the consent text and the group size.</p></section>
  </>);
}
