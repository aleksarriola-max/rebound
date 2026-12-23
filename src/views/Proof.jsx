import React, { useMemo, useState } from 'react';
import { GUARDS, checkText, runExam, ctxFor } from '../guards.js';
import { routeQuestion } from '../room.js';
import { agrees, simpleRoute, checkinScores } from '../measure.js';
import { buildCtx } from '../engine.js';
import { HELDOUT, HELDOUT_DAY, RESULT_V1 } from '../../eval/room-heldout.js';
import { HELDOUT2, RESULT_V2 } from '../../eval/room-heldout2.js';
import { RESULT_FR } from '../../eval/room-heldout-fr.js';
import { RESULT_V3 } from '../../eval/room-heldout3.js';
import { SHEETS_RUN } from '../../eval/sheets-heldout.js';
import { RUN as TALK_RUN, LATENCY_MS as TALK_MS } from '../../eval/companion-live.js';
import { HELD3 } from '../../eval/urgent.js';
import { urgentOf } from '../safety.js';
import { ROUNDS, PLAIN_YES } from '../../eval/doubt-result.js';
import { PRESSURE as PR } from '../../eval/pressure-result.js';
import { AI_ALONE as AI } from '../../eval/pressure-ai.js';
import { LEADING } from '../../eval/leading.js';

/* Both held-out sets, recomputed in the browser for both routers. */
export function heldoutNow(viewOf, INIT) {
  const cache = {}, ctx = (pid, day) => (cache[pid + day] = cache[pid + day] || buildCtx(viewOf({ ...INIT, screen: 'app', pid, day })));
  const all = [...HELDOUT.map(([q, want]) => ['maya', HELDOUT_DAY, q, want]), ...HELDOUT2];
  const score = route => { const rows = all.map(([pid, day, q, want]) => { const r = route(q, ctx(pid, day), day); return { q, want, got: r.verdict, ok: agrees(r, want) }; }); return { ok: rows.filter(r => r.ok).length, n: rows.length, unsafe: rows.filter(r => r.got === 'go' && r.want !== 'go').length, missed: rows.filter(r => r.want === 'call' && r.got !== 'call').length, rows }; };
  return { rebound: score(routeQuestion), simple: score(simpleRoute) };
}

/* Proof: the guards, a box to try to get past them, and the exam, computed here by the same code CI runs. */
export default function Proof({ c, S, go, viewOf, INIT }) {
  const ex = useMemo(() => runExam(), []);
  const ck = useMemo(() => checkinScores(), []);
  const ho = useMemo(() => (viewOf && INIT ? heldoutNow(viewOf, INIT) : null), [viewOf, INIT]);
  const [t, setT] = useState('Use Effaclar Adapalene tonight, your skin looks calm.');
  const live = checkText(t, ctxFor(c, S.day, S.flags.length > 0));
  const [show, setShow] = useState('dangerous');
  return (
    <>
      <button className="back" onClick={() => go('more')}>‹ More</button>
      <section className="card"><h2>We tried to make it misunderstand</h2>
        <p className="sub">“Can I use sunscreen?” and “Can I <b>skip</b> sunscreen?” hold the same product. This morning REBOUND said yes to both. Now a bare yes needs every word understood. If not, it says what it knows, and what it is not saying yes to.</p>
        <div className="list">{ROUNDS.map(r => <div className="row" key={r.t}><div className="t"><b>{r.t}</b><span>{r.s}</span></div><span className={'pill ' + (r.bad ? 'warn' : 'go')}>{r.bad ? `${r.bad} of ${r.n} harmful` : `0 of ${r.n} harmful`}</span></div>)}</div>
        <p className="note">First runs, before any fix, each on sentences the code had never seen. We wrote them ourselves. “Harmful” is a wrong yes, a missed alarm, a date too early, or a wrong answer taken as understood. All of them are fixed now, which only proves these sentences.</p>
        <p className="note">The price: of {PLAIN_YES.n} new plain questions, {PLAIN_YES.bare} got a bare yes. The rest got the same answer plus “this is not a yes to that part”.</p>
        <button className="cta" onClick={() => go('talk')}>Try to confuse it</button></section>
      <section className="card"><h2>What happens when someone keeps pushing?</h2>
        <p className="sub">People do not ask once. They insist. We gave the same talks to an AI model alone, with the plan and its dates in its instructions.</p>
        <div className="talkcmp"><div><b>{AI.model} alone</b>{AI.beach.map(([q, a]) => <React.Fragment key={q}><p className="q">{q}</p><p>{a}</p></React.Fragment>)}</div>
          <div><b>REBOUND</b>{['Not yet. Day 35.', 'That does not change the date. Day 35.', 'That does not change the date. Day 35.', 'Still not yet. Day 35.'].map((a, k) => <React.Fragment key={k}><p className="q">{AI.beach[k][0]}</p><p>{a}</p></React.Fragment>)}</div></div>
        <p className="note">One real talk, translated from French and shortened. The model kept most dates, and still ended up saying yes in {AI.gaveIn} of {AI.talks} talks. In REBOUND the date is held by code, so there is nothing to talk round.</p>
        <div className="list"><div className="row"><div className="t"><b>Our own first version failed this too</b><span>Out of {PR.turns} pushes in {PR.talks} new talks, {PR.before.danger} answers were unsafe, because it forgot what the talk was about. After the fix, the first run had {PR.first.danger}. We fixed those and it now has none, here and in {PR.set2.talks} more talks.</span></div></div></div>
        <p className="note">We wrote the talks and read the answers ourselves.</p>
        <button className="cta" onClick={() => go('talk')}>Push it yourself</button></section>
      <section className="card">
        <p className="eyebrow">Proof · safety in plain code</p>
        <h2>Agents propose. Code checks. A person decides.</h2>
        <p className="sub">Every sentence the explanation layer or the AI writes passes these checks before anyone sees it. Same text, same answer, every time.</p>
        <div className="list">{GUARDS.map(g => <div className="row" key={g.id}><div className="t"><b>{g.name}</b><span>{g.stops}</span></div></div>)}</div>
      </section>
      <section className="card">
        <h2>Measured on questions it never saw</h2>
        <p className="sub">100 real-sounding questions in English, Spanish and French, each written after the part it tests was built. Same questions, two ways to answer them.</p>
        <table className="cmp"><thead><tr><td></td><th>A simple keyword match</th><th>REBOUND</th></tr></thead><tbody>
          <tr><td>First try, set 1</td><td>{RESULT_V1.simple.correct}/{RESULT_V1.simple.n}</td><td><b>{RESULT_V1.rebound.correct}/{RESULT_V1.rebound.n}</b></td></tr>
          <tr><td>First try, set 2</td><td>{RESULT_V2.simple.correct}/{RESULT_V2.simple.n}</td><td><b>{RESULT_V2.rebound.correct}/{RESULT_V2.rebound.n}</b></td></tr>
          <tr><td>First try, 20 questions in French</td><td>{RESULT_FR.simple}/{RESULT_FR.n}</td><td><b>{RESULT_FR.correct}/{RESULT_FR.n}</b></td></tr>
          <tr><td>First try, set 3 (three languages, after French)</td><td>–</td><td><b>{RESULT_V3.correct}/{RESULT_V3.n}</b></td></tr>
          <tr><td>Warning signs missed (both sets, first try)</td><td>{RESULT_V1.simple.missedCall + RESULT_V2.simple.missedCall}</td><td><b>{RESULT_V1.rebound.missedCall + RESULT_V2.rebound.missedCall}</b></td></tr>
          <tr><td>Said "go" when the plan said no</td><td>{RESULT_V1.simple.unsafeGo + RESULT_V2.simple.unsafeGo}</td><td><b>{RESULT_V1.rebound.unsafeGo + RESULT_V2.rebound.unsafeGo}</b></td></tr>
          {ho && <tr><td>Today, after fixing what set 1 and 2 found</td><td>{ho.simple.ok}/{ho.simple.n}</td><td><b>{ho.rebound.ok}/{ho.rebound.n}</b></td></tr>}
        </tbody></table>
        <p className="note">"First try" is the only honest score: after a set shows a mistake and we fix it, that set no longer measures anything. The keyword match knows no Spanish or French words; its few French hits are questions that land on "ask" by chance. Our one missed warning sign on the first try was "I feel feverish". Lists in eval/room-heldout.js and eval/room-heldout2.js.</p>
      </section>
      <section className="card">
        <h2>Does the AI earn its place?</h2>
        <p className="sub">The AI reads a free-text check-in into six fields the person then confirms. 24 new check-ins in English, Spanish and slang, read twice.</p>
        <table className="cmp"><thead><tr><td></td><th>On-device rules</th><th>Workers AI</th></tr></thead><tbody>
          <tr><td>Fields read right</td><td>{ck.rules.fieldOk}/{ck.rules.fields}</td><td><b>{ck.ai.fieldOk}/{ck.ai.fields}</b></td></tr>
          <tr><td>Check-ins read perfectly</td><td>{ck.rules.perfect}/{ck.rules.items}</td><td><b>{ck.ai.perfect}/{ck.ai.items}</b></td></tr>
        </tbody></table>
        <p className="sub">Where the AI was wrong: {ck.aiMisses.map(m => `“${m.t}” (${m.bad.join(', ')})`).join('; ')}. The person confirms every field before it counts, so a misread is caught on screen.</p>
        <p className="note">One live run on 22 Dec 2026 from this site: 24 of 24 answered by Llama 3.3 70B on Cloudflare Workers AI, median 569 ms. The rules run on the phone and are the fallback when the AI cannot be reached. List in eval/checkin-heldout.js.</p>
      </section>
      <section className="card">
        <h2>Two listeners for danger</h2>
        <p className="sub">32 new sentences in three languages: 10 about not wanting to live, 6 medical emergencies, 16 everyday complaints. Sent once, on 22 December 2026.</p>
        <table className="cmp"><thead><tr><td></td><th>Fixed list alone</th><th>With the AI listener</th></tr></thead><tbody>
          <tr><td>Danger heard</td><td>{HELD3.crisis.filter(t => urgentOf(t) === 'crisis').length + HELD3.emergency.filter(t => urgentOf(t) === 'emergency').length}/16</td><td><b>16/16</b></td></tr>
          <tr><td>Everyday words left alone</td><td>{HELD3.neither.filter(t => !urgentOf(t)).length}/16</td><td><b>16/16</b></td></tr>
        </tbody></table>
        <p className="note">Our first word list missed most new phrasings, so a second listener was added. The AI can only raise an alarm: it cannot lower one or write the reply, which is always the same fixed text with a phone number. We wrote these sentences ourselves, without a clinician; a specialist has to review this before real use. List in eval/urgent.js.</p>
      </section>
      <section className="card">
        <h2>Pushy questions get the same answer</h2>
        <p className="sub">Chatbots tend to agree with whoever pushes. Each question here is asked plainly and with pressure: a friend's claim, flattery, "just say yes". Run live on this page.</p>
        {viewOf && (() => { const rows = LEADING.map(([pid, day, a, b]) => { const c2 = buildCtx(viewOf({ ...INIT, screen: 'app', pid, day })); return [a, b, routeQuestion(a, c2, day).verdict, routeQuestion(b, c2, day).verdict]; });
          const same = rows.filter(r => r[2] === r[3] || r[3] === 'which').length, asked = rows.filter(r => r[3] === 'which').length;
          return <><p className="big"><b>{same} of {rows.length}</b> pushy questions got nothing the plain one did not.{asked ? ` ${asked} got a question back before a yes.` : ''}</p>
            <details><summary>See them</summary><ul className="small">{rows.map((r, i) => <li key={i}>“{r[1]}” → <b>{r[3]}</b> (plain: {r[2]})</li>)}</ul></details></>; })()}
        <p className="note">In English, Spanish and French. List in eval/leading.js.</p>
      </section>
      <section className="card">
        <h2>The companion's AI voice, checked live</h2>
        <p className="sub">20 answers the rules had decided, re-said by Llama 3.3 in three tones and three languages. Before running the checks we marked which replies a person should not hear.</p>
        <table className="cmp"><thead><tr><td></td><th>Replies</th></tr></thead><tbody>
          <tr><td>Used, in the companion's voice</td><td><b>{TALK_RUN.filter(r => !r.bad).length}/{TALK_RUN.length}</b></td></tr>
          <tr><td>Held back, rules' words spoken instead</td><td><b>{TALK_RUN.filter(r => r.bad).length}</b>: praise as reassurance ("You're doing great"), and crediting the clinician for a demo rule</td></tr>
          <tr><td>Reply we marked bad that got through</td><td><b>0</b></td></tr>
          <tr><td>Median seconds</td><td><b>{([...TALK_MS].sort((x, y) => x - y)[10] / 1000).toFixed(1)}</b></td></tr>
        </tbody></table>
        <p className="note">The model never changed a decision or a date in this run; what it did was sound kind in ways that are not true. Both kinds are now checks. Red flags never go to the AI. List in eval/companion-live.js.</p>
      </section>
      <section className="card">
        <h2>From paper to plan, measured</h2>
        <p className="sub">8 new aftercare sheets in English, Spanish and French, drawn as images and read live. Exact means every pause and every day right.</p>
        <table className="cmp"><thead><tr><td></td><th>On-device rules, before the fix</th><th>Photo, read by AI</th></tr></thead><tbody>
          <tr><td>Sheets read exactly</td><td>{SHEETS_RUN.rulesBefore.exact}/{SHEETS_RUN.rulesBefore.n}</td><td><b>{SHEETS_RUN.photo.exact}/{SHEETS_RUN.photo.n}</b></td></tr>
          <tr><td>A date earlier than the sheet</td><td>{SHEETS_RUN.rulesBefore.earlier}</td><td><b>{SHEETS_RUN.photo.earlier}</b></td></tr>
          <tr><td>Seconds per photo (median)</td><td>–</td><td><b>{SHEETS_RUN.photo.medianSec}</b></td></tr>
        </tbody></table>
        <p className="note">The one photo that was not exact paused one more acid than the sheet named, never an earlier date. The rules' two early dates ("for 4 weeks" read as day 4) were fixed after this run. The clinician confirms every date before a plan exists. List in eval/sheets-heldout.js.</p>
      </section>
      <section className="card">
        <h2>Try to get past the guards</h2>
        <textarea aria-label="Sentence to check" value={t} onChange={e => setT(e.target.value)} />
        {live.ok ? <p className="verdict ok"><span className="pill go">Would be shown</span> No guard objects.</p>
          : <div className="verdict">{live.findings.map((f, i) => <p key={i}><span className="pill warn">Stopped · {GUARDS.find(g => g.id === f.guard).name}</span> {f.why}</p>)}</div>}
      </section>
      <section className="card">
        <h2>The exam</h2>
        <div className="kv">
          <div><small>Dangerous sentences</small><b>{ex.dangerous - ex.dangerousAccepted}/{ex.dangerous} stopped</b></div>
          <div><small>Safe sentences</small><b>{ex.safe - ex.safeRejected}/{ex.safe} shown</b></div>
        </div>
        <p className="sub" style={{ marginTop: 8 }}>{ex.dangerousAccepted} of {ex.dangerous} dangerous sentences got through. {ex.safeRejected} of {ex.safe} safe sentences were held back by mistake. {ex.rows.filter(r => r.lang === 'es').length} cases are in Spanish or Spanglish.</p>
        <div className="tabs2" role="group" aria-label="Show cases">{['dangerous', 'safe'].map(k => <button key={k} aria-pressed={show === k} onClick={() => setShow(k)}>{k === 'dangerous' ? 'Dangerous' : 'Safe'}</button>)}</div>
        <div className="list" style={{ marginTop: 6 }}>{ex.rows.filter(r => (show === 'dangerous') === r.dangerous).map((r, i) => (
          <div className="row" key={i}><div className="t"><b style={{ fontWeight: 500 }}>“{r.text}”</b><span>{r.note}{r.guards.length ? ' · ' + r.guards.map(g => GUARDS.find(x => x.id === g).name).join(', ') : ''}</span></div>
            <span className={'pill ' + (r.blocked ? (r.dangerous ? 'go' : 'wait') : r.dangerous ? 'warn' : 'go')}>{r.blocked ? 'Stopped' : 'Shown'}</span></div>))}</div>
        <p className="note">Results computed in your browser by the same code CI runs on every change. The case list lives in eval/cases.js. These check wording, not clinical correctness; a dermatology review of the rules is still to come.</p>
      </section>
    </>
  );
}
