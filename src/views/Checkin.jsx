import React, { useRef, useState } from 'react';
import { SAMPLE } from '../data.js';
import { r1 } from '../engine.js';
import { readCheckin, SRC_LABEL } from '../ai.js';
import useSpeech from '../useSpeech.js';
import { measure, direction } from '../photoCompare.js';
import GhostCamera from '../components/GhostCamera.jsx';
import { ghostOf, keepGhost, dropGhost, frameTo } from '../ghost.js';
import { urgentOf, URGENT_SAY, URGENT_PILL, URGENT_CALL, secondEar } from '../safety.js';
import { langOf } from '../room.js';
import GotInTheWay from '../components/GotInTheWay.jsx';
import Empty from '../components/Empty.jsx';

const FL = ['Pain that is getting worse', 'Swelling that is spreading', 'Oozing, blisters or yellow crust', 'Fever or feeling unwell', 'Changes near my eyes or to my vision'];

export default function Checkin({ c, S, up, go, copy, toast }) {
  const { M, A, summaryText, DEEP, P, key } = c, day = S.day, ex = S.ex;
  const [text, setText] = useState(ex ? ex.text : '');
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [heard, setHeard] = useState(null);
  const urg = urgentOf(text) || (heard && heard.t === text.trim() ? heard.l : null), ul = langOf(text);
  const pk = key(), hist = (S.photoRef && S.photoRef[pk]) || [];
  const base = hist[0], prev = hist.filter(h => h.day < day).slice(-1)[0];
  const [cmp, setCmp] = useState(null);
  const [cam, setCam] = useState(false), [camErr, setCamErr] = useState(false), [ghost, setGhost] = useState(() => ghostOf(pk));
  const last = useRef(null);
  const onPhoto = file => {
    if (!file) return;
    const url = typeof file === 'string' ? file : URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      try {
        const m = measure(img), nh = [...hist.filter(h => h.day !== day), { day, ...m }].sort((a, b) => a.day - b.day);
        up(s => ({ photoRef: { ...(s.photoRef || {}), [pk]: nh } }));
        setCmp({ vsBase: base && base.day !== day ? direction(m, base) : null, vsPrev: prev ? direction(m, prev) : null, first: !base || base.day === day });
        last.current = { day, url: frameTo(img, img.naturalWidth, img.naturalHeight, 360, 0.6) };
      } catch (e) { setCmp({ err: true }); }
      setPhoto(old => { if (old && old.startsWith('blob:')) URL.revokeObjectURL(old); return url; });
    };
    img.src = url;
  };
  const mic = useSpeech(setText, text);
  const read = async () => { if (mic.on) mic.stop(); const t = text.trim() || SAMPLE; setBusy(true); secondEar(t).then(l => { if (l) setHeard({ t, l }); }); const at = { pid: S.pid, day }; const r = await readCheckin(t); setBusy(false); const ex = { text: t, ...r };
    /* The answer belongs to the day it was asked for; if the person moved to another day meanwhile, it is dropped, never filed under the wrong day. */
    up(s => (s.pid === at.pid && s.day === at.day ? { adj: ex } : {})); };
  const drop = k => { const nx = { ...ex, [k]: k === 'sleep' ? null : false }; up({ ex: nx, adj: nx }); };
  const rv0 = A('red', day) + (ex && ex.sun ? 0.3 : 0), cv0 = A('com', day) + (ex && (ex.itch || ex.tight) ? 0.4 : 0);
  const [rv, setRv] = useState(+r1(rv0)), [cv, setCv] = useState(+r1(cv0));
  const chips = ex ? [ex.itch && ['itch', 'Mild itch'], ex.tight && ['tight', 'Tightness'], ex.sleep && ['sleep', 'Sleep: ' + ex.sleep], ex.sun && ['sun', 'Sun exposure'], ex.missed && ['missed', 'Missed a step'], ex.gym && ['gym', 'Exercise']].filter(Boolean) : [];
  const save = () => {
    const k = key(), o = S.over[k] || { red: {}, com: {} };
    up({ over: { ...S.over, [k]: { red: { ...o.red, [day]: rv }, com: { ...o.com, [day]: cv } } }, ex: null });
    toast('Saved. Your curve is updated');
    setTimeout(() => up(s => (s.tab === 'checkin' && s.day === day ? { tab: 'today', justSaved: Date.now() } : {})), 450);
  };
  return (
    <>
      <section className="card">
        <p className="eyebrow">30-second check-in · day {day}</p><h2>Tell me how today went</h2>
        <p className="sub">Say it the way you would to a friend. {mic.supported ? 'Tap the microphone and talk, or type.' : 'Voice works in Chrome, Edge and Safari. Here, type what you would say.'}</p>
        {mic.supported && <button className={'mic' + (mic.on ? ' on' : '')} aria-pressed={mic.on} onClick={mic.on ? mic.stop : mic.start}><span className="dot" aria-hidden="true" />{mic.on ? 'Listening… tap to stop' : 'Tap to talk'}</button>}
        {mic.err && <p className="note" role="alert">{mic.err}</p>}
        <textarea aria-label="Check-in text" placeholder={SAMPLE} value={text} onChange={e => setText(e.target.value)} />
        <div className="btns"><button className="cta sec" onClick={() => setText(SAMPLE)}>Use sample</button><button className="cta" disabled={busy || !!urg} onClick={read}>{busy ? 'Reading…' : 'Read my check-in'}</button></div>
      </section>
      {urg && <section className="card alert" role="alert"><span className="pill warn">{URGENT_PILL[urg][ul]}</span><p>{URGENT_SAY[urg][ul]}</p><div className="btns">{URGENT_CALL[urg][ul].map(([h, l], k) => <a key={h} className={'cta' + (k ? ' sec' : '')} href={h}>{l}</a>)}</div></section>}
      {ex && (
        <section className="card"><h2>What I heard</h2>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 0' }}>{chips.length ? chips.map(([k, l]) => <button key={k} className="pill neutral chipx" onClick={() => drop(k)} aria-label={'Remove ' + l}>{l} <span aria-hidden="true">×</span></button>) : <Empty art="listen" title="Nothing I could pick up">Try mentioning comfort, itching, sleep, sun or exercise.</Empty>}</div>
          {ex.src && <p className="note" style={{ marginTop: 2 }}>{SRC_LABEL[ex.src]}. Tap an item to remove it if I got it wrong.</p>}
          <p className="sub" style={{ margin: '6px 0 0' }}><b style={{ color: 'var(--ink)' }}>Changes to today's protocol (rules):</b></p>
          <ul style={{ margin: '4px 0 0 18px', padding: 0, fontSize: 13.5 }}>
            {ex.itch && <li>Skip the vitamin C patch test today.</li>}
            {ex.sun && <li>Extra SPF reminder at lunchtime and a second layer of Cicaplast tonight.</li>}
            {ex.sleep === 'poor' && <li>Logged. Poor sleep is noted in your summary; no routine change.</li>}
            {ex.missed && <li>Pick the routine back up tonight; nothing is doubled.</li>}
            {ex.gym && <li>Rinse with cool water after exercise, then Cicaplast.</li>}
            {!(ex.itch || ex.sun || ex.sleep === 'poor' || ex.missed || ex.gym) && <li>No change.</li>}
          </ul>
        </section>)}
      <section className="card">
        <h2>My ratings</h2>
        <p className="sub">{M.red.label} and tightness, 0 to 10. Saved ratings move your curve.{DEEP(P.fitz) ? ' For warmth and tone, think of how warm the area feels and whether marks look darker than your baseline.' : ''}</p>
        <div className="sl"><label htmlFor="s-red">{M.red.label}</label><input type="range" id="s-red" min="0" max="10" step="0.1" value={rv} onChange={e => setRv(+e.target.value)} /><output>{r1(rv)}</output></div>
        <div className="sl"><label htmlFor="s-com">Tightness</label><input type="range" id="s-com" min="0" max="10" step="0.1" value={cv} onChange={e => setCv(+e.target.value)} /><output>{r1(cv)}</output></div>
        <button className="cta" onClick={save}>Save to my curve</button>
      </section>
      <GotInTheWay c={c} S={S} up={up} go={go} />
      <section className="card">
        <h2>Guided photo (optional)</h2>
        <p className="sub">Same window light, same distance, no filter, no makeup. Centre the area of your procedure in the frame. The photo is compared on this device and never uploaded. Only two numbers are kept, unless you choose to keep one as your guide.</p>
        {cam && <GhostCamera ghost={ghost} onClose={() => setCam(false)} onBlocked={() => { setCam(false); setCamErr(true); }} onShot={u => { setCam(false); onPhoto(u); }} />}
        {!cam && <button className="cta" style={{ marginBottom: 8 }} onClick={() => { setCamErr(false); setCam(true); }}>{ghost ? `Line up with my day ${ghost.day} photo` : 'Open the guided camera'}</button>}
        {camErr && <p className="note" role="alert">The camera is not available here. You can still choose a photo below.</p>}
        <label className="cta sec" style={{ display: 'block', textAlign: 'center', cursor: 'pointer' }}>{photo ? 'Choose another photo' : 'Choose a photo'}<input type="file" accept="image/*" capture="user" aria-label="Take or choose a photo" style={{ display: 'none' }} onChange={e => onPhoto(e.target.files && e.target.files[0])} /></label>
        {photo && <div className="ph-wrap"><img src={photo} alt="Your check-in photo preview" /><i className="ph-box" aria-hidden="true" /></div>}
        {photo && cmp && !cmp.err && !ghost && <button className="cta sec" style={{ marginTop: 8 }} onClick={() => { const g = last.current; if (g && keepGhost(pk, g.day, g.url)) { setGhost(g); toast('Kept on this phone as your guide'); } else toast('This phone did not let me keep it'); }}>Keep it on this phone as my guide</button>}
        {ghost && <button className="linkbtn" onClick={() => { dropGhost(pk); setGhost(null); toast('Guide photo deleted'); }}>Delete my guide photo (day {ghost.day})</button>}
        {cmp && !cmp.err && (<div className="list" style={{ marginTop: 8 }}>
          {cmp.first && <div className="row"><div className="t"><b>Saved as your baseline</b><span>Future photos are compared with this one and with the day before.</span></div></div>}
          {cmp.vsPrev && <div className="row"><div className="t"><b>Vs your last photo</b><span>Compared on this device</span></div><span className={'pill ' + (cmp.vsPrev === 'settling' ? 'go' : cmp.vsPrev === 'changed direction' ? 'warn' : 'neutral')}>{cmp.vsPrev}</span></div>}
          {cmp.vsBase && <div className="row"><div className="t"><b>Vs your day {base.day} baseline</b><span>Direction only, never a score</span></div><span className={'pill ' + (cmp.vsBase === 'settling' ? 'go' : cmp.vsBase === 'changed direction' ? 'warn' : 'neutral')}>{cmp.vsBase}</span></div>}
          {(cmp.vsPrev === 'changed direction' || cmp.vsBase === 'changed direction') && <p className="sub" style={{ margin: '6px 0 0' }}>REBOUND does not name causes. Light and angle can change a photo, so check your ratings too, and send your summary to your clinic if it keeps changing.</p>}
        </div>)}
        {cmp && cmp.err && <p className="note" role="alert">This photo could not be read. Try another one.</p>}
        <p className="note">Experimental, demo thresholds, not validated. Design target: the same comparison runs on the phone's GPU and is checked across Fitzpatrick I to VI before release.</p>
      </section>
      <section className="card">
        <h2>Red-flag self-screen</h2>
        <p className="sub">If any of these are true, REBOUND does not interpret them. It tells you to call.</p>
        {FL.map(f => (<label className="row" key={f} style={{ alignItems: 'center', cursor: 'pointer' }}><input type="checkbox" checked={S.flags.includes(f)} onChange={e => up({ flags: e.target.checked ? [...S.flags, f] : S.flags.filter(x => x !== f) })} /><span>{f}</span></label>))}
        {S.flags.length > 0 && <div className="card alert" style={{ marginTop: 8 }}><h2>Contact your clinic today</h2><p className="sub" style={{ color: '#7A1C16', margin: 0 }}>Share the summary below. Call emergency services if you feel very unwell.</p></div>}
      </section>
      <section className="card"><h2>Summary for my clinic</h2><p className="sub">Built from my own check-ins. One tap to share.</p><pre className="sum">{summaryText(day)}</pre><button className="cta" onClick={copy}>Copy summary</button></section>
    </>
  );
}
