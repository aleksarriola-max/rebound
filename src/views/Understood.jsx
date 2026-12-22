import React, { useState } from 'react';
import { questionsFor, judge } from '../teach.js';
import Presenter from '../components/Presenter.jsx';
import useSpeech from '../useSpeech.js';

/* "Did I understand?" One question at a time, from the person's own clinic dates.
   Right: a short why. Wrong: a second, different explanation, then the question again.
   Two misses: the clinic is told to give a quick call. Unsure: asked again, never guessed. */
export default function Understood({ c, S, up, go }) {
  const qs = questionsFor(c), T = S.teach || {};
  const [step, setStep] = useState({ id: null, mode: 'ask', msg: '' });
  /* While feedback for an answered question is on screen, keep showing that question. */
  const feedback = (step.mode === 'right' || step.mode === 'call') && qs.find(q => q.id === step.id);
  const open = feedback || qs.find(q => !(T[q.id] && (T[q.id].ok || T[q.id].tries >= 2)));
  const [heard, setHeard] = useState('');
  const [sound, setSound] = useState(false);
  const [lang, setLang] = useState(typeof navigator !== 'undefined' && /^es/i.test(navigator.language || '') ? 'es' : 'en');
  const mic = useSpeech(setHeard, '', lang);

  if (!open) {
    const ok = qs.filter(q => T[q.id] && T[q.id].ok).length;
    return (
      <section className="card">
        <p className="eyebrow">Did I understand? · done</p>
        <h2>{ok} of {qs.length} instructions understood</h2>
        <p className="sub">This measures whether the instructions came across, never your skin.</p>
        <div className="list">{qs.map(q => {
          const r = T[q.id] || {};
          return (<div className="row" key={q.id}><div className="t"><b>{q.title}</b>
            <span>{r.ok ? 'Understood' : 'Your clinic will give you a quick call about this one.'}</span></div>
            <span className={'pill ' + (r.ok ? 'go' : 'ask')}>{r.ok ? 'Understood' : 'Call'}</span></div>);
        })}</div>
        <div className="btns" style={{ marginTop: 10 }}><button className="cta" onClick={() => go('today')}>Go to Today</button><button className="cta sec" onClick={() => up({ teach: {} })}>Practise again</button></div>
      </section>
    );
  }

  const i = qs.indexOf(open), rec = T[open.id] || { tries: 0, ok: false };
  const last = !qs.some(q => q.id !== open.id && !(T[q.id] && (T[q.id].ok || T[q.id].tries >= 2)));
  const mode = step.id === open.id ? step.mode : 'ask';
  const record = (res, extra = {}) => {
    if (res === 'unsure') { setStep({ id: open.id, mode: 'unsure', msg: '' }); return; }
    const tries = rec.tries + 1, ok = res === 'right';
    up({ teach: { ...T, [open.id]: { tries, ok } } });
    setStep({ id: open.id, mode: ok ? 'right' : tries >= 2 ? 'call' : 'again', msg: '', ...extra });
    setHeard('');
  };
  const answer = a => { if (mic.on) mic.stop(); record(judge(open, a).result); };
  const say = mode === 'again' ? open.explain[1] : mode === 'right' ? 'Right. ' + open.explain[0] : mode === 'call' ? `${open.explain[0]} We'll let your clinic know so they can give you a quick call.` : mode === 'unsure' ? 'I want to be sure I heard you. Tap an answer, or say it once more with the day.' : open.prompt;
  const next = () => setStep({ id: null, mode: 'ask', msg: '' });

  return (
    <>
      <section className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p className="eyebrow" style={{ margin: 0 }}>Did I understand? · Question {i + 1} of {qs.length}</p>
          <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span className="seg2" role="group" aria-label="Voice answer language">{[['en', 'English'], ['es', 'Español']].map(([k, l]) => <button key={k} aria-pressed={lang === k} onClick={() => setLang(k)}>{l}</button>)}</span>
            <button className="linkbtn" style={{ margin: 0 }} aria-pressed={sound} onClick={() => setSound(v => !v)}>{sound ? 'Sound on' : 'Sound off'}</button>
          </span>
        </div>
        <div className="qdots" aria-hidden="true">{qs.map((q, k) => <i key={q.id} className={T[q.id] ? (T[q.id].ok ? 'ok' : T[q.id].tries >= 2 ? 'call' : 'now') : k === i ? 'now' : ''} />)}</div>
        <Presenter key={open.id + mode} text={say} speak={sound} mood={mode === 'again' || mode === 'unsure' ? 'again' : 'calm'} />
        {mode === 'right' || mode === 'call' ? (
          <button className="cta" style={{ marginTop: 10 }} onClick={next}>{last ? 'See my result' : 'Next question'}</button>
        ) : (<>
          {mode === 'again' && <p className="sub" style={{ margin: '10px 0 4px' }}><b style={{ color: 'var(--ink)' }}>Again:</b> {open.prompt}</p>}
          <div className="opts" role="group" aria-label="Answers">{open.options.map(o => <button key={o.key} onClick={() => answer({ key: o.key })}>{o.label}</button>)}</div>
          {mic.supported && <button className={'mic' + (mic.on ? ' on' : '')} aria-pressed={mic.on} onClick={mic.on ? mic.stop : mic.start}><span className="dot" aria-hidden="true" />{mic.on ? 'Listening… tap to stop' : lang === 'es' ? 'Responder con voz (español)' : 'Answer by voice (English)'}</button>}
          {mic.err && <p className="note" role="alert">{mic.err}</p>}
          {heard && !mic.on && (<div className="heard"><p style={{ margin: 0 }}>I heard: <b>“{heard}”</b>. Is that right?</p>
            <div className="btns" style={{ marginTop: 6 }}><button className="cta" onClick={() => answer(heard)}>Yes, that's my answer</button><button className="cta sec" onClick={() => setHeard('')}>No, try again</button></div></div>)}
        </>)}
      </section>
      <p className="note" style={{ padding: '0 4px' }}>Questions come from your confirmed clinic dates and REBOUND's rules. Plain code checks each answer; the AI is not involved. Demo.</p>
    </>
  );
}
