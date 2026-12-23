import React, { useState } from 'react';
import { readClinic, SRC_LABEL } from '../ai.js';
import { FZ, PROCS, SENS, SHELF_T, OSAMPLE } from '../data.js';
import { validDay } from '../paper.js';

export default function Onboard({ S, up, restart, finish }) {
  const o = S.ob, st = o.step, N = 6;
  const set = patch => up(s => ({ ob: { ...s.ob, ...patch } }));
  const [busy, setBusy] = useState(false);
  const readIt = async () => { const t = o.instr || OSAMPLE; setBusy(true); set({ instr: t }); const r = await readClinic(t); setBusy(false); up(s => (s.ob.instr === t ? { ob: { ...s.ob, parsed: r.items, parsedSrc: r.src } } : {})); };
  const all = SHELF_T.map(x => x.id), owned = o.owned || all;
  return (
    <section className="card">
      <div className="steps">{Array.from({ length: N }, (_, i) => <i key={i} className={i <= st ? 'on' : ''} />)}</div>
      <p className="eyebrow">Step {st + 1} of {N}</p>
      {st === 0 && (<><h2>What did you have done?</h2>
        <div className="chips" style={{ marginTop: 8 }}>{PROCS.map(p => <button key={p} aria-pressed={o.proc === p} onClick={() => set({ proc: p })}>{p}</button>)}</div>
        <label htmlFor="ob-name" className="sub" style={{ display: 'block', marginTop: 12 }}>First name</label>
        <input type="text" id="ob-name" value={o.name} placeholder="Your first name" autoComplete="off" maxLength={30} onChange={e => set({ name: e.target.value })} />
        <p className="note">Demo: your Twin starts on day 14 so you can see a full curve.</p></>)}
      {st === 1 && (<><h2>Your clinician's instructions</h2><p className="sub">Paste them, or type the key dates. REBOUND reads them and you confirm.</p>
        <textarea aria-label="Clinician instructions" placeholder={OSAMPLE} value={o.instr} onChange={e => set({ instr: e.target.value, parsed: null })} />
        <div className="btns"><button className="cta sec" onClick={() => set({ instr: OSAMPLE, parsed: null })}>Use sample</button><button className="cta" disabled={busy} onClick={readIt}>{busy ? 'Reading…' : 'Read it'}</button></div>
        {o.parsed && (<div style={{ marginTop: 10 }}><b style={{ fontSize: 13.5 }}>I found {o.parsed.length} date{o.parsed.length === 1 ? '' : 's'}. Confirm they are right:</b>
          {o.parsed.map(x => <div className="row" key={x.id}><div className="t"><b>{x.lab}</b><span>Not before day <input className="dayin" type="number" min="1" max="999" value={x.day ?? ''} aria-label={`First day for ${x.lab}`} onChange={e => set({ parsed: o.parsed.map(y => (y.id === x.id ? { ...y, day: e.target.value } : y)) })} />{!validDay(x.day) && <em className="lost"> The date is not clear here. Type it, or leave it empty and REBOUND will say “ask your clinic”.</em>}</span></div><button className="pill go chipx" aria-label={'Remove ' + x.lab} onClick={() => set({ parsed: o.parsed.filter(y => y.id !== x.id) })}>Clinician ×</button></div>)}
          {o.parsedSrc && <p className="note">{SRC_LABEL[o.parsedSrc]}. Remove anything that is not in your instructions.</p>}
          {!o.parsed.length && <p className="sub">No dates found. Standard rules will apply.</p>}</div>)}</>)}
      {st === 2 && (<><h2>Skin tone</h2><p className="sub">The Fitzpatrick scale helps pick the right pigmentation guidance. You can skip it.</p>
        <div className="fz">{FZ.map(f => <button key={f[0]} aria-pressed={o.fitz === f[0]} onClick={() => set({ fitz: f[0] })}><i style={{ background: f[1] }} /><b>{f[0]}</b><br />{f[2]}</button>)}
          <button aria-pressed={o.fitz === ''} onClick={() => set({ fitz: '' })}><i style={{ background: 'repeating-linear-gradient(45deg,#ddd 0 6px,#f3f3f3 6px 12px)' }} /><b>Prefer not to say</b></button></div></>)}
      {st === 3 && (<><h2>Sensitivities</h2><div className="chips" style={{ marginTop: 8 }}>{SENS.map(s => <button key={s} aria-pressed={o.sens.includes(s)} onClick={() => set({ sens: o.sens.includes(s) ? o.sens.filter(x => x !== s) : [...o.sens, s] })}>{s}</button>)}</div></>)}
      {st === 4 && (<><h2>Your shelf</h2><p className="sub">Tick what you own. In production you photograph the labels and confirm each read.</p>
        {SHELF_T.map(t => <label className="row" key={t.id} style={{ alignItems: 'center', cursor: 'pointer' }}><input type="checkbox" checked={owned.includes(t.id)} onChange={e => set({ owned: e.target.checked ? [...owned, t.id] : owned.filter(x => x !== t.id) })} /><span><b style={{ fontSize: 14 }}>{t.name}</b><br /><span style={{ fontSize: 12, color: 'var(--mute)' }}>{t.brand}</span></span></label>)}</>)}
      {st === 5 && (<><h2>Any event coming up?</h2><p className="sub">Your Twin plans backwards from it.</p>
        <label htmlFor="ob-evl" className="sub" style={{ display: 'block' }}>What is it?</label><input type="text" id="ob-evl" value={o.evl} maxLength={40} onChange={e => set({ evl: e.target.value })} />
        <label htmlFor="ob-evd" className="sub" style={{ display: 'block', marginTop: 8 }}>Days from now</label><input type="number" id="ob-evd" min="3" max="80" value={o.evd} onChange={e => set({ evd: Math.min(80, Math.max(3, +e.target.value || 21)) })} /></>)}
      <div className="btns" style={{ marginTop: 12 }}>
        {st > 0 ? <button className="cta sec" onClick={() => set({ step: st - 1 })}>Back</button> : <button className="cta sec" onClick={restart}>Cancel</button>}
        {st < N - 1 ? <button className="cta" disabled={busy} onClick={() => (st === 1 && !o.parsed && o.instr.trim() ? readIt() : set({ step: st + 1 }))}>Next</button> : <button className="cta" onClick={finish}>Build my Twin</button>}
      </div>
    </section>
  );
}
