import React, { useEffect, useMemo, useRef, useState } from 'react';
import { runLab, ranked, FRICTIONS, PHASE, segName } from '../lab.js';
import { simulateLab, WEEKS, PER_WEEK, HIDDEN, grade } from '../labsim.js';
import { IDEAS, cleanIdeas, searchFor, needText } from '../ideas.js';
import { note } from '../run.js';
import { LAB_RESULT as R } from '../../eval/lab-result.js';

const ALCHEMI = 'https://www.loreal.com/en/press-release/group/loreal-and-nvidia-to-accelerate-beauty-discovery-powered-by-predictive-ai-science/'; // copy-guard: definition (a link address, not our words)
const pc = x => Math.round(x * 100) + '%';
const who = g => (g.p >= 0 && g.s < 0 ? `people after ${{ 0: 'microneedling', 1: 'a fractional laser', 2: 'a chemical peel' }[g.p]}` : g.s >= 0 && g.p < 0 ? `people with ${segName(g)}` : segName(g));
const LOG = {
  noticed: l => <>I noticed something in <b>{who(l.g)}</b>. My bet: <b>{pc(l.guess)}</b> of new people will say it too.</>,
  kept: l => <><b>It held up.</b> New people came and it was still there.</>,
  dropped: () => <><b>I was wrong.</b> New people did not say it. Dropped.</>,
  faded: () => <><b>It used to be true.</b> It stopped showing up, so I retired it.</>,
};
function Curve({ curve, groups }) {
  const X = d => 34 + d * 20.5, Y = v => 128 - v * 14.5, path = c => c.map((v, d) => `${d ? 'L' : 'M'}${X(d)} ${Y(v).toFixed(1)}`).join('');
  return (<svg className="labcurve" viewBox="0 0 340 160" role="img" aria-label="Average redness or warmth from day 1 to day 14. People who met two or more problems stay higher for longer.">
    {[0, 4, 8].map(v => <g key={v}><path d={`M34 ${Y(v)}H302`} stroke="var(--line)" /><text x="26" y={Y(v) + 4} textAnchor="end">{v}</text></g>)}
    <path d={path(curve[0])} fill="none" stroke="var(--me)" strokeWidth="2.5" /><path d={path(curve[1])} fill="none" stroke="var(--repair)" strokeWidth="2.5" strokeDasharray="6 4" />
    <text x={X(5) + 6} y={Y(curve[1][5]) - 10} fill="var(--repair)" fontWeight="700" className="lt">two or more problems</text><text x={X(1)} y={Y(0.3)} className="lt" fill="var(--me)" fontWeight="700">none or one</text>
    <text x="34" y="152">day 1</text><text x="302" y="152" textAnchor="end">day 14</text>
  </svg>);
}
export default function Lab({ S, up, go, initialWeek = WEEKS - 1 }) {
  const sim = useMemo(() => simulateLab(), []), votes = S.labVotes || {};
  const [w, setW] = useState(initialWeek), [play, setPlay] = useState(false), [pick, setPick] = useState(0), [ai, setAi] = useState({}), [real, setReal] = useState(null), [all, setAll] = useState(false);
  const r = useMemo(() => runLab(sim.cube, { upTo: w, votes }), [w, votes]), best = ranked(r), l = best[Math.min(pick, best.length - 1)], g = grade(r.leads);
  const byId = Object.fromEntries(r.leads.map(x => [x.id, x])), log = [...r.log].reverse(), count = s => r.leads.filter(x => x.status === s).length;
  useEffect(() => { if (!play) return; if (w >= WEEKS - 1) { setPlay(false); return; } const id = setTimeout(() => setW(w + 1), 1100); return () => clearTimeout(id); }, [play, w]);
  useEffect(() => { let on = true; fetch('/api/lab').then(x => x.json()).then(d => on && setReal(d)).catch(() => on && setReal({ connected: false })); return () => { on = false; }; }, []);
  const key = l && l.id, mine = (key && ai[key]) || {}, live = useRef(true); useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const ask = async () => { setAi(a => ({ ...a, [key]: { busy: true } })); let ideas = [];
    try { const d = await (await fetch('/api/idea', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ f: l.f, h: l.h, p: l.g.p, s: l.g.s }) })).json(); ideas = cleanIdeas(d.ideas, l.f); note('idea', ideas.length); } catch (e) { /* offline */ }
    if (live.current) setAi(a => ({ ...a, [key]: { ideas, none: !ideas.length } })); };
  const vote = v => up({ labVotes: { ...votes, [l.f]: votes[l.f] === v ? 0 : v } });
  return (<>
    <button className="back" onClick={() => go('more')}>‹ More</button>
    <section className="card labtop"><p className="eyebrow">Simulation · for people who create products</p><h2>What should we make next?</h2>
      <p>The Lab reads recoveries and looks for what skin still needs. It makes a bet, waits for new people, and drops what does not hold.</p>
      <div className="labnums"><div><b>{((w + 1) * PER_WEEK).toLocaleString('en-US')}</b><span>recoveries read</span></div><div><b>{count('kept')}</b><span>needs that held up</span></div><div><b>{count('dropped')}</b><span>bets it lost</span></div></div>
      <label htmlFor="labw">Week {w + 1} of {WEEKS}</label><input id="labw" type="range" min="0" max={WEEKS - 1} value={w} onChange={e => { setPlay(false); setW(+e.target.value); }} />
      <button className="cta" onClick={() => { note('lab', 'play'); if (play) { setPlay(false); return; } if (w >= WEEKS - 1) setW(0); setPlay(true); }}>{play ? 'Pause' : 'Watch it learn from week 1'}</button></section>
    {l ? <section className="card"><p className="eyebrow">A need that held up</p>
      {best.length > 1 && <div className="chips" role="group" aria-label="Needs that held up">{best.map((x, i) => <button key={x.id} aria-pressed={x === l} onClick={() => setPick(i)}>{FRICTIONS[x.f]}</button>)}</div>}
      <p className="labneed">{FRICTIONS[l.f]}</p><p className="sub">{PHASE[l.h]}, {who(l.g)}</p>
      <div className="bbars">{[['This group', l.check.rate], ['Everyone else', l.check.rest]].map(([k, v]) => <div className="bbar" key={k}><span>{k}</span><i><em style={{ width: Math.min(100, v * 200) + '%' }} /></i><b>{pc(v)}</b></div>)}</div>
      <p className="sub">First bet: {pc(l.guess)}. Then {l.check.n} new people came: {pc(l.check.rate)}.</p>
      <h3>Three places to start</h3><p className="sub">Written by us, to open the conversation.</p>
      <div className="list">{IDEAS[l.f].map(i => <Idea key={i[0]} i={i} />)}</div>
      {mine.ideas && mine.ideas.length > 0 && <><h3>From the AI</h3><div className="list">{mine.ideas.map(i => <Idea key={i[0]} i={i} />)}</div></>}
      {mine.none && <p className="note" role="status">No AI idea passed our filter this time. Try again.</p>}
      <button className="cta" disabled={mine.busy} onClick={ask} style={{ marginTop: 10 }}>{mine.busy ? 'Thinking…' : 'Ask the AI for more ideas'}</button>
      <a className="cta sec" href={searchFor(l)} target="_blank" rel="noreferrer">Check what already exists</a>
      <p className="note">The Lab cannot know whether an idea is new. A person has to look.</p>
      <div className="tabs2" role="group" aria-label="Guide the Lab" style={{ marginTop: 10 }}><button aria-pressed={votes[l.f] === 1} onClick={() => vote(1)}>Look for more like this</button><button aria-pressed={votes[l.f] === -1} onClick={() => vote(-1)}>Less of this</button></div></section>
      : <section className="card"><h2>Nothing has held up yet</h2><p className="sub">It has seen too few new people to be sure. Move the week forward.</p></section>}
    <section className="card"><h2>Its notebook</h2><ol className="labnote">{log.slice(0, all ? 99 : 6).map((e, i) => { const x = byId[e.id]; return <li key={e.id + e.kind + i} data-k={e.kind}><small>Week {e.w + 1} · {FRICTIONS[x.f]}, {PHASE[x.h]}</small><p>{LOG[e.kind](x)}</p></li>; })}</ol>
      {log.length === 0 && <p className="sub">Week 1: only reading.</p>}{log.length > 6 && <button className="linkbtn" onClick={() => setAll(!all)}>{all ? 'Show less' : `Show all ${log.length} notes`}</button>}</section>
    <section className="card"><h2>How skin settles</h2><p className="sub">Average redness or warmth, 0 to 10, all {sim.size.toLocaleString('en-US')} invented recoveries.</p><Curve curve={sim.curve} groups={sim.groups} />
      <p className="note">We built this gap into the simulation. With real people it would show that two things go together, not that one causes the other.</p></section>
    <section className="card"><h2>Is it any good?</h2><p className="sub">We hid {HIDDEN.length} needs in this world and did not tell it. By week {w + 1} it has found {g.found}{g.wrong ? `, and kept ${g.wrong} that we never hid` : ''}. Then we tried {R.worlds} other worlds.</p>
      <div className="list">
        <div className="row"><div className="t"><b>It found {R.found.toLocaleString('en-US')} of {R.of.toLocaleString('en-US')} hidden needs</b><span>and kept {R.wrong} that were only chance.</span></div></div>
        <div className="row"><div className="t"><b>One report, with no second look, listed {R.reportWrong} chance findings</b><span>That is why it waits for new people.</span></div></div>
        <div className="row"><div className="t"><b>Its bets get closer with experience</b><span>Off by {R.seasons[0]} points in its first season, {R.seasons[3]} by the fourth.</span></div></div>
        <div className="row"><div className="t"><b>With needs 40% fainter it finds about half</b><span>{R.hardFound} of {R.hardOf.toLocaleString('en-US')}. It would need more people.</span></div></div></div>
      <p className="note">Invented worlds, so this tests the method, not the market.</p></section>
    <section className="card"><h2>Where it fits at L'Oréal</h2><div className="list">
      <div className="row"><div className="t"><b>TrendSpotter listens to what people post</b><span>It reads blogs and social media for rising trends. <a href="https://www.loreal.com/en/articles/science-and-technology/trendspotter-an-aipowered-tool-to-fuel-product-innovation/" target="_blank" rel="noreferrer">Source</a></span></div></div>
      <div className="row"><div className="t"><b>NVIDIA ALCHEMI helps scientists explore formulas</b><span>It simulates how ingredients behave. <a href={ALCHEMI} target="_blank" rel="noreferrer">Source</a></span></div></div>
      <div className="row"><div className="t"><b>The Lab would add the day</b><span>Every recovery has a known day zero. So it can say who needs something, and on which day. This is our proposal; it is not connected to either.</span></div></div></div></section>
    <section className="card"><p className="eyebrow">Real people</p><h2>{!real ? 'Looking…' : !real.connected ? 'Not collecting yet' : !real.enough ? 'Collecting. Not enough people yet' : `About ${real.people} people so far`}</h2>
      <p className="sub">{real && real.enough ? (real.leads.length ? '' : 'Nothing has held up yet.') : 'The same agent is ready for real counts. Everything above is invented.'}</p>
      {real && real.enough && <div className="list">{real.leads.map(x => <div className="row" key={x.f + x.h + x.g.p + x.g.s + x.status}><div className="t"><b>{needText(x)}</b><span>{x.rate}% here, {x.rest}% elsewhere. {x.status === 'kept' ? 'Held up' : x.status === 'faded' ? 'Retired' : 'Dropped'}.</span></div></div>)}</div>}
      <button className="cta sec" onClick={() => up({ pid: 'maya', day: 9, tab: 'checkin' })}>See what the person taps</button></section>
  </>);
}
const Idea = ({ i }) => <div className="row"><div className="t"><b>{i[0]}</b><span>{i[1]}</span><span className="labtest">To test: {i[2]}</span></div></div>;
