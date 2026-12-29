import React, { useEffect, useState, useRef } from 'react';
import { readClinic, SRC_LABEL } from '../ai.js';
import { PROCS, OSAMPLE } from '../data.js';
import { planFrom, sealedPlan, shrink, readPhoto, validDay, missingDates } from '../paper.js';
import { startFor, daySince } from '../data.js';
import { gapsIn } from '../coverage.js';
import { QR } from './Tools.jsx';
import SealTry from '../components/SealTry.jsx';
import { printCard } from '../card.js';
import { note } from '../run.js';

/* For clinics: an aftercare sheet, pasted or photographed, becomes a patient's plan and a QR in seconds.
   The AI reads; the clinician confirms every date before anything is made. */
export default function Paper({ exit, openPlan }) {
  const [text, setText] = useState(''), [proc, setProc] = useState('Microneedling');
  const [busy, setBusy] = useState(''), [items, setItems] = useState(null), [src, setSrc] = useState(''), [photo, setPhoto] = useState(''), [err, setErr] = useState('');
  const [plan, setPlan] = useState(null), [start, setStart] = useState(() => startFor(0));
  const ago = daySince(start), okStart = ago !== null && ago <= 60 && ago >= -30;
  const [sealed, setSealed] = useState(null), [sealErr, setSealErr] = useState(false);
  useEffect(() => { let on = true; setSealed(null); setSealErr(false); if (plan) sealedPlan(plan).then(r => on && setSealed(r)).catch(() => on && setSealErr(true)); return () => { on = false; }; }, [plan]);
  const missing = items ? missingDates(text, items) : [];
  const onPhoto = async e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    setErr(''); setBusy('photo'); setItems(null); setPlan(null);
    try { const d = await readPhoto(await shrink(f)); setText(d.text); setPhoto(`Read from your photo by ${d.model.split('/').pop()}. Check the text before you go on.`); }
    catch (x) { setErr('The photo could not be read here. Paste the text instead.'); }
    setBusy(''); e.target.value = '';
  };
  const now = useRef(text); now.current = text;
  const readIt = async () => { const t = text || OSAMPLE; if (!text) { setText(t); now.current = t; } setBusy('read'); setPlan(null); const r = await readClinic(t); if (now.current === t) { setItems(r.items); setSrc(r.src); note('paper'); setTimeout(() => { const e = document.getElementById('sheet-dates'); e && e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, 80); } setBusy(''); }; // dates belong to the text they were read from
  const setDay = (id, v) => { setPlan(null); setItems(items.map(x => (x.id === id ? { ...x, day: v, lost: undefined, many: undefined } : x))); };
  return (
    <>
      <section className="card" style={{ background: '#2A1730', color: '#fff', border: 0 }}>
        <button className="back" onClick={exit} style={{ color: '#FFC65C' }}>‹ Back</button>
        <p className="eyebrow" style={{ color: '#9FB0C3', marginTop: 8 }}>For clinics</p>
        <h2 style={{ color: '#fff' }}>From paper to plan</h2>
        <p className="sub" style={{ color: '#B9C6D6', margin: 0 }}>Your aftercare sheet becomes your patient's daily plan and a QR, in under a minute. You confirm every date.</p>
      </section>
      <section className="card">
        <h2>1 · Your sheet</h2>
        <div className="btns">
          <label className="cta sec filebtn">{busy === 'photo' ? 'Reading the photo (about 15 s)…' : 'Take a photo of the sheet'}<input type="file" accept="image/*" capture="environment" onChange={onPhoto} disabled={!!busy} /></label>
          <button className="cta sec" onClick={() => { setText(OSAMPLE); setPhoto(''); setItems(null); setPlan(null); }}>Use a sample sheet</button>
        </div>
        <textarea aria-label="Aftercare sheet text" readOnly={busy === 'photo'} placeholder="Or paste the text of your sheet here" value={text} onChange={e => { setText(e.target.value); setItems(null); setPlan(null); }} />
        {photo && <p className="note">{photo}</p>}
        {err && <p className="note" role="alert">{err}</p>}
        <p className="eyebrow" style={{ marginTop: 10 }}>Procedure</p>
        <div className="chips">{PROCS.map(p => <button key={p} aria-pressed={proc === p} onClick={() => { setProc(p); setPlan(null); }}>{p}</button>)}</div>
        <label className="sub" style={{ display: 'block', margin: '12px 0 10px' }}>Date of the procedure (day 0) <input type="date" className="dayin" style={{ width: 'auto' }} value={start} onChange={e => { setStart(e.target.value); setPlan(null); }} /></label>
        <button className="cta" disabled={!!busy} onClick={readIt}>{busy === 'read' ? 'Reading…' : 'Read the dates'}</button>
      </section>
      {items && (
        <section className="card" id="sheet-dates">
          <h2>2 · Confirm the dates</h2>
          {items.length ? items.map(x => (
            <div className="row" key={x.id}><div className="t"><b>{x.lab}</b><span>Not before day <input className="dayin" type="number" min="1" max="999" value={x.day} aria-label={`First day for ${x.lab}`} onChange={e => setDay(x.id, e.target.value)} />{x.lost ? <em className="lost"> {x.why === 'odd' ? `I am not sure about “${x.odd}”, so I will not guess. Type the first safe day.` : x.why === 'adds' ? `Your sheet adds one wait to another, so day ${x.lost} may be too early. Type the total.` : `I read day ${x.lost}, but your sheet does not say it for this product. Type the right one.`}</em> : x.read ? <em className="lost"> The AI read day {x.read}; your sheet says day {x.day}. Is that right?</em> : x.many ? <em className="lost"> Your sheet gives {x.many.map(d => 'day ' + d).join(' and ')}. I kept the later one. Is that right?</em> : null}</span></div>
              <button className="pill wait chipx" aria-label={'Remove ' + x.lab} onClick={() => { setPlan(null); setItems(items.filter(y => y.id !== x.id)); }}>Remove</button></div>)) : <p className="sub">No dates found. REBOUND's standard rules will apply, marked as demo rules.</p>}
          {missing.map(m => <div className="row" key={m.id}><div className="t"><b>{m.lab}</b><span>Your sheet mentions it, but I found no clear date. Without one, a demo rule applies.</span></div><button className="pill ask" onClick={() => { setPlan(null); setItems([...items, { id: m.id, lab: m.lab, day: '' }]); }}>Add a date</button></div>)}
          {src && <p className="note">{SRC_LABEL[src]}.</p>}
          <button className="cta" disabled={!okStart || !items.every(x => validDay(x.day))} onClick={() => setPlan(planFrom(proc, items, start))}>These are right · make the plan</button>
          {!okStart && <p className="note" role="alert">Check the date of the procedure.</p>}
          {!items.every(x => validDay(x.day)) && <p className="note" role="alert">Each date must be a whole day from 1 to 999.</p>}
        </section>)}
      {items && text.trim().length > 20 && (() => { const g = gapsIn(text); return (
        <section className="card"><h2>What your sheet leaves out</h2>
          {g.length ? <><p className="sub">I did not find these in the text. Patients are likely to ask, so a line each may save a call.</p>
            <ul style={{ margin: '6px 0', paddingLeft: 20 }}>{g.map(x => <li key={x.k} style={{ marginBottom: 6 }}><b>{x.t}.</b> {x.q}</li>)}</ul></> : <p className="sub">It touches all nine everyday questions I look for.</p>}
          <p className="note">A plain word search in English, Spanish and French. It finds topics, not whether the advice is right. You write the answers.</p></section>); })()}
      {plan && (<>
        <section className="card">
          <h2>3 · Hand it over</h2>
          <p className="sub">Your patient scans this before leaving. Their plan opens with your dates, then four questions check they understood.</p>
          {sealed ? <><div className="bigqr"><QR text={sealed.url} /></div><p className="sealwords"><small>Your clinic's seal</small><b>{sealed.words}</b></p></> : <p className="note" role="status">{sealErr ? 'This browser could not seal the plan, so there is no link to share.' : 'Sealing…'}</p>}
          <div className="btns"><button className="cta" onClick={() => openPlan({ ...plan, seal: sealed && { words: sealed.words, pub: new URL(sealed.url).searchParams.get('plan').split('~')[1] } })}>Open it as the patient</button>
            <button className="cta sec" disabled={!sealed} onClick={() => printCard({ url: sealed.url, proc, lines: plan.fields.clinic, words: sealed.words })}>Print the recovery card</button>{sealed && <a className="cta sec" href={'https://wa.me/?text=' + encodeURIComponent('Your recovery plan from the clinic: ' + sealed.url)} target="_blank" rel="noreferrer">Send by WhatsApp</a>}</div>
          <p className="note">The link holds only the procedure type, its date and your confirmed pause days. No name, no photo. If anyone changes a character, your patient's phone will not open it.</p>
        </section><SealTry /></>)}
    </>
  );
}
