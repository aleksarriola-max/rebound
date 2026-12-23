import React, { useRef, useState } from 'react';
import { readLabel } from '../label.js';
import { shrink } from '../paper.js';

const HEAD = {
  call: ['warn', 'Contact your clinic first', () => 'You ticked a warning sign today. That comes before any product.'],
  wait: ['wait', 'Not yet', r => `Something in it is paused for you until day ${r.until}.`],
  ask: ['ask', 'Ask your clinic', () => 'It has an ingredient no rule covers for you.'],
  none: ['neutral', 'Nothing paused was found', () => 'None of the ingredients your plan pauses today is in this text. That does not mean it is right for your skin now: with a new product, ask your clinic.'],
  short: ['neutral', 'I need the whole list', () => 'This is too short to be a full ingredient list, so I cannot say what is missing.'],
};
/* Any product, not only the ones in our catalogue: the ingredient list is checked against this person's dates. */
export default function LabelCheck({ c, S }) {
  const [text, setText] = useState(''), [state, setState] = useState(''), [src, setSrc] = useState(''), run = useRef(0);
  const r = text.trim().length > 3 ? readLabel(text, c, S.day) : null, h = r && HEAD[r.verdict];
  const photo = async f => {
    if (!f) return; const me = ++run.current; setState('busy'); setSrc(''); setText('');
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 25000);
    try {
      const image = await shrink(f, 1280);
      const q = await fetch('/api/sheet', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ image, kind: 'label' }), signal: ctl.signal }), d = await q.json();
      if (!q.ok || !d.text) throw new Error('failed');
      if (me === run.current) { setText(d.text); setSrc('photo'); setState(''); }
    } catch (e) { if (me === run.current) setState('err'); } finally { clearTimeout(tm); }
  };
  return (
    <section className="card"><h2>Check any label</h2>
      <p className="sub">Photograph or paste the ingredient list of any product, any brand. It is checked against your dates for day {S.day}.</p>
      <label className="cta sec" style={{ display: 'block', textAlign: 'center', cursor: 'pointer' }}>{state === 'busy' ? 'Reading the label…' : 'Photograph the ingredients'}<input type="file" accept="image/*" capture="environment" disabled={state === 'busy'} aria-label="Photograph the ingredients" style={{ display: 'none' }} onChange={e => { photo(e.target.files && e.target.files[0]); e.target.value = ''; }} /></label>
      {state === 'err' && <p className="note" role="alert">The label could not be read. Try closer and with more light, or paste the list.</p>}
      <textarea aria-label="Ingredient list" style={{ marginTop: 8 }} placeholder="Aqua, Glycerin, Glycolic Acid…" value={text} onChange={e => { run.current++; setState(''); setText(e.target.value); }} />
      {src === 'photo' && text && <p className="note">AI typed this from your photo. Compare it with the package: a missed line changes the answer.</p>}
      <div aria-live="polite">{r && <div className="lab-res">
        <span className={'pill ' + h[0]}>{h[1]}</span><p style={{ margin: '6px 0' }}>{h[2](r)}</p>
        {r.verdict !== 'call' && r.found.length > 0 && <div className="list">{r.found.map(f => <div className="row" key={f.id}><div className="t"><b>{f.names.join(', ')}</b><span>{f.st === 'ask' ? 'No rule covers it: a question for your clinic' : `${f.cls} · ${f.by === 'c' ? "your clinician's date" : 'demo rule date'}: day ${f.from} (${c.fmt(f.from)})`}</span></div><span className={'pill ' + f.st}>{f.st === 'go' ? 'Date reached' : f.st === 'wait' ? 'D' + f.from : 'Ask'}</span></div>)}</div>}
      </div>}</div>
      <p className="note">Plain code reads the list; AI only types it out from a photo. The label photo is sent once to be read and REBOUND does not save it. Photograph the package, not your face. Demo.</p>
    </section>
  );
}
