import React, { useEffect, useRef, useState } from 'react';
import { replyTo, phrase, greeting, cleanPersona, TONES, HUES, DEFAULT_PERSONA } from '../companion.js';
import { speechLang } from '../useSpeech.js';
import { logEvent } from '../tester.js';

/* Talk with your own companion. You name it and pick its tone; it listens hands-free and answers out loud.
   Before it speaks, the crew that decided can say its part. Rules and clinician dates decide; the AI only re-phrases. */
const CREW = { guard: ['Guard', 0.9, 0.85], rules: ['Rules', 1.0, 0.95], clinic: ['Clinic', 0.95, 1.1], twin: ['Twin', 1.0, 1.25], pharmacy: ['Pharmacy', 1.05, 1.0] };
const VERDICT = {
  go: ['go', { en: 'Go ahead', es: 'Adelante', fr: "C'est bon" }], wait: ['wait', { en: 'Not yet', es: 'Todavía no', fr: 'Pas encore' }],
  ask: ['ask', { en: 'Ask clinician', es: 'Pregunta a tu clínica', fr: 'Demande à ta clinique' }], call: ['warn', { en: 'Contact clinic today', es: 'Contacta a tu clínica hoy', fr: "Contacte ta clinique aujourd'hui" }],
  stop: ['warn', { en: 'Stopped by the Guard', es: 'Detenido por el Guardia', fr: 'Arrêté par le Gardien' }],
};
const CHIPS = { en: ['How am I doing?', 'What can I use tonight?', 'Can I go to the gym today?', "I'm nervous about my event"], es: ['¿Cómo voy?', '¿Qué puedo usar hoy?', '¿Puedo ir a la playa?', 'Estoy nerviosa'], fr: ["Où j'en suis ?", "Qu'est-ce que je peux utiliser ?", 'Puis-je reprendre le rétinol ?', "J'ai peur"] };

const synth = () => (typeof window !== 'undefined' && window.speechSynthesis) || null;
const Rec = () => typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
/* Speak one line and resolve when it ends (or right away when there is no voice). */
function say(text, lang, rate = 1, pitch = 1) {
  const s = synth();
  if (!s || !text) return Promise.resolve();
  return new Promise(res => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = speechLang(lang); u.rate = rate; u.pitch = pitch;
    const v = s.getVoices().find(x => x.lang && x.lang.toLowerCase().startsWith(lang)); if (v) u.voice = v;
    const done = () => { clearTimeout(t); res(); }, t = setTimeout(done, 4000 + text.length * 90);
    u.onend = done; u.onerror = done; s.speak(u);
  });
}

function Avatar({ p, state, crew }) {
  return (
    <div className={`ava ava-${p.hue} ${state}`} aria-hidden="true">
      <svg viewBox="0 0 160 160">
        <circle className="ava-halo" cx="80" cy="80" r="72" />
        <circle className="ava-ring" cx="80" cy="80" r="64" />
        <g className="ava-body">
          <path d="M80 30c18 24 34 40 34 61a34 34 0 0 1-68 0c0-21 16-37 34-61z" className="ava-drop" />
          <circle cx="68" cy="90" r="4" className="ava-eye" /><circle cx="92" cy="90" r="4" className="ava-eye" />
          <ellipse className="ava-mouth" cx="80" cy="107" rx="8" ry={state === 'speaking' ? 5 : 2} />
        </g>
      </svg>
      {crew && <span className="ava-crew">{CREW[crew][0]}</span>}
    </div>
  );
}

function Builder({ p0, onDone }) {
  const [p, setP] = useState(cleanPersona(p0));
  return (
    <section className="card">
      <p className="eyebrow">Your companion</p><h2>Make it yours</h2>
      <p className="sub">Name it, pick how it talks and its colour. The tone changes how it talks, never what it decides. It is not a person or a professional, so names like Doctor or Nurse are not kept.</p>
      <label className="sub" htmlFor="pn">Name</label>
      <input id="pn" type="text" value={p.name} maxLength={20} onChange={e => setP(q => ({ ...q, name: e.target.value }))} />
      <p className="sub" style={{ margin: '10px 0 4px' }}>Tone</p>
      <div className="chips" role="group" aria-label="Tone">{Object.entries(TONES).map(([k, t]) => <button key={k} aria-pressed={p.tone === k} onClick={() => setP(q => ({ ...q, tone: k }))}><b>{t.label}</b> · {t.hint}</button>)}</div>
      <p className="sub" style={{ margin: '10px 0 4px' }}>Language it starts in</p>
      <span className="seg2" role="group" aria-label="Language">{[['en', 'English'], ['es', 'Español'], ['fr', 'Français']].map(([k, l]) => <button key={k} aria-pressed={p.lang === k} onClick={() => setP(q => ({ ...q, lang: k }))}>{l}</button>)}</span>
      <p className="sub" style={{ margin: '10px 0 4px' }}>Colour</p>
      <div className="hues" role="group" aria-label="Colour">{HUES.map(h => <button key={h} className={'hue hue-' + h} aria-pressed={p.hue === h} aria-label={h} onClick={() => setP(q => ({ ...q, hue: h }))} />)}</div>
      <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0' }}><Avatar p={cleanPersona(p)} state="idle" /></div>
      <button className="cta" onClick={() => onDone(cleanPersona(p))}>Meet {cleanPersona(p).name}</button>
    </section>
  );
}

export default function Companion({ c, S, up, go }) {
  const p = cleanPersona(S.persona || DEFAULT_PERSONA);
  const [editing, setEditing] = useState(!S.persona);
  const [log, setLog] = useState([]);
  const [text, setText] = useState('');
  const [state, setState] = useState('idle'); // idle | listening | thinking | speaking
  const [crewNow, setCrewNow] = useState(null);
  const [voice, setVoice] = useState(true), [crewVoice, setCrewVoice] = useState(true), [useAI, setUseAI] = useState(true), [hands, setHands] = useState(false);
  const [lang, setLang] = useState(p.lang);
  const rec = useRef(null), alive = useRef(true), handsRef = useRef(false), busy = useRef(false), logRef = useRef(log), end = useRef(null);
  handsRef.current = hands; logRef.current = log;
  const sendRef = useRef(null), langRef = useRef(lang); langRef.current = lang;
  const tone = TONES[p.tone];

  useEffect(() => () => { alive.current = false; rec.current && rec.current.abort(); synth() && synth().cancel(); }, []);
  useEffect(() => { if (!editing && !log.length) { const g = greeting(c, S.day, p); setLog([{ who: 'ren', text: g.answer, r: g, by: 'rules' }]); } }, [editing]);
  useEffect(() => { end.current && end.current.scrollIntoView && end.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [log.length, state]);

  const listen = () => {
    const R = Rec(); if (!R || busy.current) return;
    synth() && synth().cancel();
    const r = new R(); r.lang = speechLang(langRef.current); r.interimResults = true; r.continuous = false;
    let heard = '';
    r.onresult = e => { heard = [...e.results].map(x => x[0].transcript).join(' '); setText(heard); };
    r.onerror = () => { setState('idle'); setHands(false); };
    r.onend = () => { rec.current = null; if (!alive.current) return; if (heard.trim()) sendRef.current(heard); else { setState('idle'); setHands(false); } };
    rec.current = r; setState('listening'); r.start();
  };
  const stopAll = () => { setHands(false); rec.current && rec.current.abort(); synth() && synth().cancel(); setState('idle'); setCrewNow(null); };

  async function send(t0) {
    const t = String(t0 ?? text).trim(); if (!t || busy.current) return;
    busy.current = true; setText(''); setState('thinking');
    const r = replyTo(t, c, S.day, p);
    logEvent('talk', r.verdict || r.intent);
    const hist = [...logRef.current, { who: 'me', text: t }];
    setLog(hist);
    const ph = useAI && r.kind === 'route' ? await phrase(r, p, hist, c, S.day) : { text: r.answer, by: 'rules' };
    if (!alive.current) return;
    const entry = { who: 'ren', text: ph.text, r, by: ph.by, why: ph.why };
    if (voice && crewVoice && r.steps && r.steps.length) {
      setState('speaking');
      for (const st of r.steps) { if (!alive.current) return; setCrewNow(st.station); await say(st.line, r.lang, CREW[st.station][1], CREW[st.station][2]); }
      setCrewNow(null);
    }
    setLog(l => [...l, entry]);
    if (voice) { setState('speaking'); await say(ph.text, r.lang, tone.rate, tone.pitch); }
    busy.current = false;
    if (!alive.current) return;
    setState('idle');
    if (handsRef.current && r.verdict !== 'call') listen(); else if (r.verdict === 'call') setHands(false);
  }

  sendRef.current = send;
  if (editing) return (<><button className="back" onClick={() => go('more')}>‹ More</button><Builder p0={p} onDone={np => { up({ persona: np }); setLang(np.lang); setLog([]); setEditing(false); }} /></>);

  const canVoice = !!Rec();
  return (
    <>
      <button className="back" onClick={() => go('more')}>‹ More</button>
      <section className="card talk-head">
        <Avatar p={p} state={state} crew={crewNow} />
        <div style={{ flex: 1 }}>
          <p className="eyebrow" style={{ margin: 0 }}>Your companion · day {S.day}</p>
          <h2 style={{ margin: '2px 0' }}>{p.name}</h2>
          <p className="sub" style={{ margin: 0 }}>{tone.label} · {state === 'listening' ? 'Listening…' : state === 'thinking' ? 'Checking with the crew…' : state === 'speaking' ? (crewNow ? CREW[crewNow][0] + ' is speaking' : 'Speaking') : 'Ready'}</p>
          <button className="linkbtn" onClick={() => { stopAll(); setEditing(true); }}>Change name or tone</button>
        </div>
      </section>

      <section className="card talk-log" aria-live="polite">
        {log.map((m, i) => m.who === 'me'
          ? <p key={i} className="bub me">{m.text}</p>
          : <div key={i} className="bub ren">
              <p>{m.text}</p>
              {m.r && m.r.verdict && <span className={'pill ' + VERDICT[m.r.verdict][0]}>{VERDICT[m.r.verdict][1][m.r.lang] || VERDICT[m.r.verdict][1].en}</span>}
              {m.r && m.r.steps && m.r.steps.length > 0 && <details className="crew"><summary>How the crew decided</summary><ol>{m.r.steps.map((s, k) => <li key={k} className={s.tone}><b>{CREW[s.station][0]}</b> {s.line}</li>)}</ol></details>}
              <small className="by">{m.by === 'ai' ? `Said by AI in ${p.name}'s voice · passed the 7 guards` : m.why ? `The rules' own words (AI phrasing not used: ${m.why})` : m.r && m.r.kind === 'intent' && m.r.intent !== 'hello' ? 'Fixed reply · no AI' : "The rules' own words"}</small>
              {m.r && m.r.next === 'summary' && <button className="cta sec" onClick={() => go('passport')}>Open my summary for the clinic</button>}
              {m.r && m.r.next === 'question' && <button className="linkbtn" onClick={() => up({ questions: [...(S.questions || []), log[i - 1] ? log[i - 1].text : ''] })}>Add to my questions for the clinic</button>}
              {m.r && m.r.whatIf && <button className="linkbtn" onClick={() => { up({ wi: m.r.topic }); go('whatif'); }}>See both paths</button>}
            </div>)}
        {state === 'thinking' && <p className="bub ren typing" aria-label="Thinking"><span /><span /><span /></p>}
        <div ref={end} />
      </section>

      <section className="card">
        {canVoice && <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className={'mic' + (state === 'listening' ? ' on' : '')} style={{ margin: 0, flex: 1 }} aria-pressed={hands}
            onClick={() => (hands || state !== 'idle') ? stopAll() : (setHands(true), listen())}>
            <span className="dot" aria-hidden="true" />{hands || state !== 'idle' ? 'Stop talking' : `Talk with ${p.name}, hands-free`}</button>
          <span className="seg2" role="group" aria-label="Language you speak">{[['en', 'EN'], ['es', 'ES'], ['fr', 'FR']].map(([k, l]) => <button key={k} aria-pressed={lang === k} onClick={() => setLang(k)}>{l}</button>)}</span>
        </div>}
        <div className="askrow" style={{ marginTop: 8 }}>
          <input aria-label={`Message to ${p.name}`} type="text" value={text} maxLength={160} placeholder={CHIPS[lang][0]} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
          <button className="cta" disabled={state === 'thinking'} onClick={() => send()}>Send</button>
        </div>
        <div className="chips" style={{ marginTop: 10 }}>{CHIPS[lang].map(s => <button key={s} onClick={() => send(s)}>{s}</button>)}</div>
        <div className="toggles">
          <label><input type="checkbox" checked={voice} onChange={e => setVoice(e.target.checked)} /> Speak out loud</label>
          <label><input type="checkbox" checked={crewVoice} disabled={!voice} onChange={e => setCrewVoice(e.target.checked)} /> Let the crew speak first</label>
          <label><input type="checkbox" checked={useAI} onChange={e => setUseAI(e.target.checked)} /> AI phrasing in {p.name}'s tone</label>
        </div>
        <p className="note">{p.name} never decides: clinician dates and REBOUND's rules do. With AI phrasing on, the rules' answer and your last few lines go to Workers AI to be re-said in this tone; the reply is used only if it keeps the decision and every date, adds no number and passes the 7 guards. Red flags never go to the AI. Nothing is stored. Demo.</p>
      </section>
    </>
  );
}
