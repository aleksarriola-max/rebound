import React, { useEffect, useRef, useState } from 'react';
import { telOf } from '../quick.js';

/* One place to reach the clinic, open from every screen. REBOUND sends nothing by itself. */
const ES = { 'Contact my clinic': 'Contactar a mi clínica', "Text them my summary": 'Mandarles mi resumen', 'Change the number': 'Cambiar el número', "My clinic's number, kept on this phone only": 'Número de mi clínica, guardado solo en este teléfono', 'Keep it': 'Guardar', 'Copy my summary': 'Copiar mi resumen', 'Share my summary': 'Compartir mi resumen', 'What the summary says': 'Qué dice el resumen', Close: 'Cerrar' };
export default function Contact({ c, S, up, onClose, copy, summary, lang = 'en' }) {
  const L = t => (lang === 'es' && ES[t]) || t, es = lang === 'es';
  const ref = useRef(null), tel = telOf(S.clinicTel), [num, setNum] = useState(''), [editing, setEditing] = useState(false), demo = S.pid !== 'custom';
  useEffect(() => { const d = ref.current; if (d && d.showModal && !d.open) d.showModal(); }, []);
  const share = typeof navigator !== 'undefined' && navigator.share;
  return (
    <dialog ref={ref} className="contact" aria-labelledby="ct-h" onClose={onClose} onClick={e => e.target === ref.current && ref.current.close()}>
      <div className="ct-in">
        <h2 id="ct-h">{L('Contact my clinic')}</h2>
        <p className="ct-now">{es ? <><b>¿Te cuesta respirar, se te hincha la cara o la garganta, o te sientes muy mal?</b> No esperes respuesta. <a href="tel:911">Llama al 911</a> (EE. UU. y México) o al <a href="tel:112">112</a> (Europa).</> : <><b>Trouble breathing, swelling of the face or throat, or feeling very unwell?</b> Do not wait for a reply. <a href="tel:911">Call 911</a> (US) or <a href="tel:112">112</a> (Europe).</>}</p>
        {tel && !editing ? <><a className="cta" href={`tel:${tel}`}>Call {tel}</a><a className="cta sec" href={`sms:${tel}?&body=${encodeURIComponent(summary)}`}>{L('Text them my summary')}</a><button className="linkbtn" onClick={() => { setNum(tel); setEditing(true); }}>{L('Change the number')}</button></>
          : <form onSubmit={e => { e.preventDefault(); if (telOf(num)) { up({ clinicTel: telOf(num) }); setEditing(false); } }}><label htmlFor="ct-n">{L("My clinic's number, kept on this phone only")}</label><div className="ct-f"><input id="ct-n" type="tel" autoComplete="off" value={num} onChange={e => setNum(e.target.value)} /><button className="cta" disabled={!telOf(num)}>{L('Keep it')}</button></div></form>}
        <button className="cta sec" onClick={copy}>{L('Copy my summary')}</button>
        {share && <button className="cta sec" onClick={() => navigator.share({ title: 'My recovery summary', text: summary }).catch(() => {})}>{L('Share my summary')}</button>}
        <details><summary>{L('What the summary says')}</summary><pre className="sum">{summary}</pre></details>
        {demo && <p className="note">{es ? `${c.P.name} es inventada y no tiene clínica real. Nada se envía hasta que tú lo elijas.` : `${c.P.name} is an invented person with no real clinic. Nothing is sent until you choose it.`}</p>}
        <button className="cta sec" onClick={() => ref.current.close()}>{L('Close')}</button>
      </div>
    </dialog>);
}
