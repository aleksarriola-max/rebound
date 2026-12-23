import React, { useState } from 'react';
import Bottle from '../components/Bottle.jsx';
import { QR } from './Tools.jsx';
import { TAPS, TAP_PEOPLE, tapOf, tapUrl, canWrite, writeTag } from '../tap.js';
import { speechLang } from '../useSpeech.js';

/* What opens when a phone touches the tag. Readable from across a table, in one look. */
export default function Tap({ plans, own, ownDay = null, id, initialWho = null, setId, onPlan, exit }) {
  const [who, setWho] = useState(initialWho || (own ? 'own' : null)), [lang, setLang] = useState('en'), [msg, setMsg] = useState('');
  const c = who === 'own' ? own : who && plans[who], day = who === 'own' && ownDay !== null ? ownDay : c && c.S.day, t = c && tapOf(c, id, day, lang);
  const say = () => { if (!window.speechSynthesis) { setMsg('This browser cannot speak.'); return; } const u = new SpeechSynthesisUtterance(t.line); u.lang = speechLang(lang); window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); };
  const write = async () => { setMsg('Hold the phone to the tag…'); try { await writeTag(id); setMsg('Done. Tap the bottle with any phone.'); } catch (e) { setMsg('That tag was not written. Check that NFC is on and try again.'); } };
  return (
    <>
      <button className="linkbtn" onClick={exit}>‹ Back to start</button>
      <section className="tapped" data-st={t ? t.st : 'idle'} aria-live="polite">
        <Bottle st={t && t.st} near={!!t} />
        {t ? <>
          <p className="tp-who">{who === 'own' ? 'Your plan' : c.P.name}, day {day}</p>
          {t.st === 'wait' && <h2><b>{t.left}</b> more {t.left === 1 ? 'night' : 'nights'}</h2>}
          {t.st === 'go' && <h2>You can open it</h2>}
          {t.st === 'ask' && <h2>Ask first</h2>}
          {t.st === 'call' && <h2>Call your clinic</h2>}
          <p lang={lang}>{t.line}</p>
          {t.by && <p className="tp-by">{t.by === 'clinic' ? 'Date set by the clinic. REBOUND cannot move it.' : 'Date set by a demo rule. A clinic can replace it.'}</p>}
          <button className="cta" onClick={say}>Let the bottle speak</button>
          <div className="tabs2" role="group" aria-label="Language">{[['en', 'English'], ['es', 'Español'], ['fr', 'Français']].map(([k, n]) => <button key={k} aria-pressed={lang === k} onClick={() => setLang(k)}>{n}</button>)}</div>
        </> : <><h2>Whose skin is this?</h2><p>The bottle does not know you. Your plan does.</p></>}
      </section>
      <section className="card"><h2>Tap it as someone else</h2>
        <div className="ob-who light" role="group" aria-label="Whose phone">{own && <button aria-pressed={who === 'own'} onClick={() => setWho('own')}><b>My plan</b><span>Day {ownDay ?? own.S.day}</span></button>}
          {TAP_PEOPLE.map(p => <button key={p} aria-pressed={who === p} onClick={() => setWho(p)}><b>{plans[p].P.name}</b><span>{plans[p].P.proc}</span></button>)}</div>
        {t && <button className="cta sec" style={{ marginTop: 10 }} onClick={() => onPlan(who)}>{who === 'own' ? 'Open my plan' : `Open ${c.P.name}'s plan`}</button>}
        <p className="note">Three demo people, 14 days after their procedure.</p>
      </section>
      <section className="card"><h2>Make a real one</h2>
        <p className="sub">Any NFC sticker works. It holds only a web address: no name, no date, no battery.</p>
        <label className="ob-pick">What is in the bottle?<select value={id} onChange={e => setId(e.target.value)}>{Object.entries(TAPS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <div className="ob-qr"><QR text={tapUrl(id)} /><p>No sticker yet? Tape this code to the bottle. Same answer.</p></div>
        <p className="ob-url">{tapUrl(id)}</p>
        {canWrite() ? <button className="cta" onClick={write}>Write it to a sticker</button> : <p className="sub">To write a sticker from this page, open it in Chrome on an Android phone. Or use any free NFC writing app with the address above.</p>}
        <a className="cta sec" href="/print/rebound-tag.stl" download>Download the tag to 3D print</a>
        <p role="status" className="sub">{msg}</p>
        <p className="note">The printed tag fits a round 25 mm sticker. Keep it off metal, which blocks the signal.</p>
      </section>
    </>
  );
}
