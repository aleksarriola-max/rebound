import React, { useEffect, useState } from 'react';
import { activeTest, finishTest, loadTests, clearTests, summaryOf, asText, cancelTest } from '../tester.js';

/* Shown only while a test runs (open the site with ?test). The tester uses the app in silence for about 60 seconds,
   then answers three questions. The team reads results in More, on the same device. */
export default function TesterBar({ onDone }) {
  const [t, setT] = useState(activeTest()), [now, setNow] = useState(Date.now()), [ask, setAsk] = useState(false);
  const [a, setA] = useState({ sentence: '', stuck: '', wouldUse: '' });
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  if (!t) return null;
  const sec = Math.max(0, Math.round((now - t.t0) / 1000));
  if (!ask) return (
    <div className="testerbar" role="status"><span>Test · {sec}s · please don’t ask the team anything, just use it.</span>
      <button className="cta sec" onClick={() => setAsk(true)}>{sec >= 60 ? 'Time’s up · 3 questions' : 'I’m done'}</button>
      <button className="linkbtn" style={{ color: '#9FB0C3' }} onClick={() => { cancelTest(); setT(null); onDone && onDone(true); }}>Cancel</button></div>);
  return (
    <div className="testerform" role="dialog" aria-label="Three questions">
      <h2>Three quick questions</h2>
      <label>In one sentence, what does this do?<textarea value={a.sentence} onChange={e => setA({ ...a, sentence: e.target.value })} /></label>
      <label>Where did you get stuck or confused? (optional)<textarea value={a.stuck} onChange={e => setA({ ...a, stuck: e.target.value })} /></label>
      <fieldset><legend>After a skin procedure, would you use it?</legend>
        {['yes', 'maybe', 'no'].map(k => <button key={k} className={'cta ' + (a.wouldUse === k ? 'dark' : 'sec')} aria-pressed={a.wouldUse === k} onClick={() => setA({ ...a, wouldUse: k })}>{k}</button>)}</fieldset>
      <button className="cta" disabled={!a.sentence.trim()} onClick={() => { finishTest(a); setT(null); onDone && onDone(); }}>Save on this device</button>
      <p className="note">Nothing that identifies you is saved: no name, no contact, no photo.</p>
    </div>);
}

export function TesterResults() {
  const [rows, setRows] = useState(loadTests()), s = summaryOf(rows);
  if (!rows.length) return <section className="card"><h2>Tests with real people</h2><p className="sub">No tests on this device yet. Open the site with ?test at the end of the address, hand the phone to someone, say nothing for 60 seconds.</p></section>;
  return (
    <section className="card"><h2>Tests with real people · {s.n}</h2>
      <div className="kv">
        <div><small>Made Maya’s call</small><b>{s.madeTheCall}/{s.n}</b></div>
        <div><small>Median time to first decision</small><b>{s.medianFirstDecision ?? '–'}s</b></div>
        <div><small>Would use it</small><b>{s.wouldUse.yes} yes · {s.wouldUse.maybe} maybe · {s.wouldUse.no} no</b></div>
        <div><small>Got stuck somewhere</small><b>{s.stuck}/{s.n}</b></div>
      </div>
      <pre className="testlog">{asText(rows)}</pre>
      <div className="btns"><button className="cta sec" onClick={() => navigator.clipboard && navigator.clipboard.writeText(asText(rows))}>Copy all</button>
        <button className="linkbtn" onClick={() => { clearTests(); setRows([]); }}>Clear tests on this device</button></div>
    </section>);
}
