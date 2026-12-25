import React, { useEffect, useRef, useState } from 'react';
import { replyTo, urgentReply, phrase, greeting, cleanPersona, cleanMem, remember, TONES, HUES, DEFAULT_PERSONA } from '../companion.js';
import { raises } from '../triage.js';
import { URGENT_PILL, URGENT_CALL, secondEar, within } from '../safety.js';
import { speechLang } from '../useSpeech.js';
import { note } from '../run.js';
import { keepThread, unfinished } from '../thread.js';
import { shareCount } from '../share.js';
import { logEvent } from '../tester.js';

/* Talk with your own companion. You name it and pick its tone; it listens hands-free and answers out loud.
   The answer comes first; the crew that decided can explain after. Rules and clinician dates decide; the AI only re-phrases. */
const CREW = { guard: ['Guard', 0.9, 0.85], rules: ['Rules', 1.0, 0.95], clinic: ['Clinic', 0.95, 1.1], twin: ['Twin', 1.0, 1.25], pharmacy: ['Pharmacy', 1.05, 1.0] };
const VERDICT = {
  go: ['go', { en: 'Go ahead', es: 'Adelante', fr: "C'est bon" }], wait: ['wait', { en: 'Not yet', es: 'Todavía no', fr: 'Pas encore' }],
  ask: ['ask', { en: 'Ask clinician', es: 'Pregunta a tu clínica', fr: 'Demande à ta clinique' }], call: ['warn', { en: 'Contact clinic today', es: 'Contacta a tu clínica hoy', fr: "Contacte ta clinique aujourd'hui" }],
  which: ['ask', { en: 'Not a yes yet', es: 'Todavía no es un sí', fr: 'Pas encore un oui' }],
  stop: ['warn', { en: 'Stopped by the Guard', es: 'Detenido por el Guardia', fr: 'Arrêté par le Gardien' }],
  crisis: ['warn', URGENT_PILL.crisis],
  emergency: ['warn', URGENT_PILL.emergency],
};
const BREATHE = { en: ['Breathe in', 'and out'], es: ['Inhala', 'y exhala'], fr: ['Inspire', 'et expire'] };

/* One minute: in for 4 seconds, out for 6, six times. A ring grows and shrinks; the voice counts if sound is on. */
function Breathe({ name, lang, voice, onDone }) {
  const [i, setI] = useState(0), [phase, setPhase] = useState('in');
  useEffect(() => {
    let alive = true, t;
    const run = async k => {
      if (!alive || k >= 6) { alive && onDone(); return; }
      setI(k); setPhase('in'); if (voice) say(BREATHE[lang][0], lang, 0.85, 1);
      t = setTimeout(() => { if (!alive) return; setPhase('out'); if (voice) say(BREATHE[lang][1], lang, 0.8, 1); t = setTimeout(() => run(k + 1), 6000); }, 4000);
    };
    run(0);
    return () => { alive = false; clearTimeout(t); synth() && synth().cancel(); };
  }, []);
  return (
    <div className="breathe" role="timer" aria-label={`Breathing with ${name}, round ${i + 1} of 6`}>
      <div className={'breathe-ring ' + phase}><span>{BREATHE[lang][phase === 'in' ? 0 : 1]}</span></div>
      <small>Round {i + 1} of 6 · a minute with {name}</small>
      <button className="linkbtn" onClick={onDone}>Stop</button>
    </div>
  );
}

/* Talk to my clinic: the summary and saved questions, ready to call or send. The contact here is a made-up example. */
function Handoff({ c, S, close, copy }) {
  const text = c.summaryText(S.day); // already lists the saved questions
  return (
    <section className="card handoff">
      <p className="eyebrow">Talk to my clinic</p>
      <h2>Your clinic, with everything ready</h2>
      <p className="sub">A person at your clinic reads this, not the AI. Example contact for the demo.</p>
      <pre className="sumtext">{text}</pre>
      <div className="btns">
        <a className="cta" href="tel:+15555550100">Call (555) 555-0100</a>
        <a className="cta sec" href={'mailto:clinic@example.com?subject=' + encodeURIComponent('Recovery day ' + S.day) + '&body=' + encodeURIComponent(text)}>Email it</a>
        {copy && <button className="cta sec" onClick={() => copy(text)}>Copy</button>}
      </div>
      <button className="linkbtn" onClick={close}>Back to the conversation</button>
    </section>
  );
}
const CHIPS = { en: ['How am I doing?', 'What can I use tonight?', 'Can I go to the gym today?', "I'm nervous about my event"], es: ['¿Cómo voy?', '¿Qué puedo usar hoy?', '¿Puedo ir a la playa?', 'Estoy nerviosa'], fr: ["Où j'en suis ?", "Qu'est-ce que je peux utiliser ?", 'Puis-je reprendre le rétinol ?', "J'ai peur"] };

/* After a "not yet", the ways people really push. */
const PUSH = { en: ['Just a little bit?', 'What about tomorrow?', 'My friend did it', 'Why?'], es: ['¿Y un poquito?', '¿Y mañana?', 'Mi amiga ya lo hizo', '¿Por qué?'], fr: ['Juste un peu ?', 'Et demain ?', 'Mon amie le fait', 'Pourquoi ?'] };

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

const URGENT = ['call', 'crisis', 'emergency'];
export default function Companion({ c, S, up, go, copyText }) {
  const p = cleanPersona(S.persona || DEFAULT_PERSONA);
  const [editing, setEditing] = useState(!S.persona);
  const [log, setLog] = useState([]);
  const [text, setText] = useState('');
  const [state, setState] = useState('idle'); // idle | listening | thinking | speaking
  const [crewNow, setCrewNow] = useState(null);
  const [voice, setVoice] = useState(true), [crewVoice, setCrewVoice] = useState(false), [useAI, setUseAI] = useState(true), [hands, setHands] = useState(false);
  const [lang, setLang] = useState(p.lang);
  const [breathing, setBreathing] = useState(false), [handoff, setHandoff] = useState(false);
  const mem = cleanMem(S.mem), memRef = useRef(mem); memRef.current = mem;
  const rec = useRef(null), alive = useRef(true), handsRef = useRef(false), busy = useRef(false), logRef = useRef(log), end = useRef(null);
  handsRef.current = hands; logRef.current = log;
  const turn = useRef(0), thread = useRef(null), sendRef = useRef(null), langRef = useRef(lang); langRef.current = lang;
  const tone = TONES[p.tone];

  useEffect(() => () => { alive.current = false; rec.current && rec.current.abort(); synth() && synth().cancel(); }, []);
  useEffect(() => { if (!editing && !log.length) { const g = greeting(c, S.day, p, mem, S.pid); setLog([{ who: 'ren', text: g.answer, r: g, by: 'rules' }]); } }, [editing]);
  useEffect(() => { end.current && end.current.scrollIntoView && end.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [log.length, state]);

  const listen = (before = '', again = 0) => {
    const R = Rec(); if (!R || busy.current) return;
    synth() && synth().cancel();
    const r = new R(); r.lang = speechLang(langRef.current); r.interimResults = true; r.continuous = false;
    let heard = before;
    r.onresult = e => { heard = (before ? before + ' ' : '') + [...e.results].map(x => x[0].transcript).join(' '); setText(heard); };
    r.onerror = () => { setState('idle'); setHands(false); };
    r.onend = () => { rec.current = null; if (!alive.current) return; if (heard.trim() && again < 2 && unfinished(heard)) listen(heard.trim(), again + 1); else if (heard.trim()) sendRef.current(heard); else { setState('idle'); setHands(false); } };
    rec.current = r; setState('listening'); r.start();
  };
  /* Talking over it, typing over it or tapping it: it goes quiet at once and listens. */
  const hush = () => { turn.current++; busy.current = false; synth() && synth().cancel(); setCrewNow(null); setState('idle'); };
  const interrupt = () => { hush(); if (Rec()) { setHands(true); listen(); } };
  const stopAll = () => { turn.current++; busy.current = false; setHands(false); rec.current && rec.current.abort(); synth() && synth().cancel(); setState('idle'); setCrewNow(null); };

  const alarm = (u, t) => { hush(); setHands(false); thread.current = keepThread(null, u); setLog(x => (x.some(m => m.r && m.r.late === t) ? x : [...x, { who: 'ren', text: u.answer, r: { ...u, late: t }, by: 'rules' }])); };
  async function send(t0) {
    const t = String(t0 ?? text).trim(); if (!t) return;
    if (busy.current) hush();
    const me = ++turn.current, on = () => alive.current && me === turn.current;
    busy.current = true; setText(''); setState('thinking');
    let r = replyTo(t, c, S.day, p, thread.current);
    /* Words the fixed list did not catch get a second listener. It can only raise the alarm. */
    const ear = useAI && !URGENT_CALL[r.verdict] ? secondEar(t, { proc: c.P.proc, day: S.day }).then(l => (raises(l, r.verdict) ? l : null)) : null;
    logEvent('talk', r.verdict || r.intent);
    const hist = [...logRef.current, { who: 'me', text: t }];
    setLog(hist);
    const own = { text: r.answer, by: 'rules' };
    /* The rules' answer is ready now. The two AI helpers get a short, shared wait; a "yes" waits longer for the listener. */
    const t0ai = performance.now();
    const [heard, said] = await Promise.all([ear ? within(ear, r.verdict === 'go' ? 2500 : 1500) : null, useAI && r.kind === 'route' && !r.follow ? within(phrase(r, p, hist, c, S.day), 1200) : own]);
    if (heard) r = urgentReply(heard, t);
    else if (ear) ear.then(l => { if (l && alive.current) alarm(urgentReply(l, t), t); });
    /* The person already wrote something else. An ordinary answer can be dropped; one that sends them to a human never is. */
    if (!on()) { if (alive.current && URGENT.includes(r.verdict)) alarm(r, t); return; }
    thread.current = keepThread(thread.current, r);
    if (r.follow && r.verdict === 'wait') note('push', r.follow);
    if (said && (said.by === 'ai' || (said.why && said.why !== 'AI not reachable'))) note('ai', said.by === 'rules' ? 'thrown' : 'used', performance.now() - t0ai);
    if (memRef.current.on) up({ mem: remember(memRef.current, S.pid, S.day, r, t) });
    shareCount(S, c, r);
    const ph = heard ? { text: r.answer, by: 'rules' } : said || own;
    setLog(l => [...l, { who: 'ren', text: ph.text, r, by: ph.by, why: ph.why }]);
    if (voice) { setState('speaking'); await say(ph.text, r.lang, tone.rate, tone.pitch); if (!on()) return; }
    if (voice && crewVoice && !r.follow && r.steps && r.steps.length) {
      for (const st of r.steps) { setCrewNow(st.station); await say(st.line, r.lang, CREW[st.station][1], CREW[st.station][2]); if (!on()) return; }
      setCrewNow(null);
    }
    busy.current = false;
    if (!on()) return;
    setState('idle');
    if (handsRef.current && !URGENT.includes(r.verdict)) listen(); else setHands(false);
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
          <button className="linkbtn" onClick={() => { stopAll(); setHandoff(true); }}>Talk to my clinic</button>
        </div>
      </section>

      {handoff && <Handoff c={c} S={S} copy={t => copyText(t, 'Summary copied')} close={() => setHandoff(false)} />}
      <section className="card talk-log" aria-live="polite">
        {log.map((m, i) => m.who === 'me'
          ? <p key={i} className="bub me">{m.text}</p>
          : <div key={i} className="bub ren">
              <p>{m.text}</p>
              {m.r && m.r.verdict && <span className={'pill ' + VERDICT[m.r.verdict][0]}>{VERDICT[m.r.verdict][1][m.r.lang] || VERDICT[m.r.verdict][1].en}</span>}
              {m.r && m.r.options && i === log.length - 1 && <div className="chips readings">{m.r.options.map(o => <button key={o.label} onClick={() => send(o.q || o.label)}>{o.label}</button>)}</div>}
              {m.r && m.r.steps && m.r.steps.length > 0 && <details className="crew"><summary>How the crew decided</summary><ol>{m.r.steps.map((s, k) => <li key={k} className={s.tone}><b>{CREW[s.station][0]}</b> {s.line}</li>)}</ol></details>}
              <small className="by">{m.by === 'ai' ? `Said by AI in ${p.name}'s voice · passed the 7 guards` : m.why ? `The rules' own words (AI phrasing not used: ${m.why})` : m.r && m.r.kind === 'intent' && m.r.intent !== 'hello' ? 'Fixed reply · no AI' : "The rules' own words"}</small>
              {m.r && URGENT_CALL[m.r.verdict] && <div className="btns">{URGENT_CALL[m.r.verdict][m.r.lang].map(([h, l], k) => <a key={h} className={'cta' + (k ? ' sec' : '')} href={h}>{l}</a>)}</div>}
              {m.r && m.r.intent === 'feel' && <button className="cta sec" onClick={() => { stopAll(); setBreathing(true); }}>Breathe with {p.name} for a minute</button>}
              {m.r && (m.r.next === 'summary' || m.r.verdict === 'call') && <button className="cta sec" onClick={() => { stopAll(); setHandoff(true); }}>Talk to my clinic</button>}
              {m.r && m.r.special === 'normal' && <button className="cta sec" onClick={() => { stopAll(); go('expect'); }}>{{ es: 'Ver lo que describen las guías', fr: 'Voir ce que décrivent les guides' }[m.r.lang] || 'See what guides describe'}</button>}
              {m.r && m.r.next === 'question' && <button className="linkbtn" onClick={() => up({ questions: [...(S.questions || []), log[i - 1] ? log[i - 1].text : ''] })}>Add to my questions for the clinic</button>}
              {m.r && m.r.whatIf && <button className="linkbtn" onClick={() => { up({ wi: m.r.topic }); go('whatif'); }}>See both paths</button>}
            </div>)}
        {breathing && <Breathe name={p.name} lang={lang} voice={voice} onDone={() => setBreathing(false)} />}
        {state === 'thinking' && <p className="bub ren typing" aria-label="Thinking"><span /><span /><span /></p>}
        <div ref={end} />
      </section>

      <section className="card">
        {canVoice && <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className={'mic' + (state === 'listening' ? ' on' : '')} style={{ margin: 0, flex: 1 }} aria-pressed={hands}
            onClick={() => state === 'speaking' ? interrupt() : (hands || state !== 'idle') ? stopAll() : (setHands(true), listen())}>
            <span className="dot" aria-hidden="true" />{state === 'speaking' ? 'Tap to interrupt' : hands || state !== 'idle' ? 'Stop talking' : `Talk with ${p.name}, hands-free`}</button>
          <span className="seg2" role="group" aria-label="Language you speak">{[['en', 'EN'], ['es', 'ES'], ['fr', 'FR']].map(([k, l]) => <button key={k} aria-pressed={lang === k} onClick={() => setLang(k)}>{l}</button>)}</span>
        </div>}
        <div className="askrow" style={{ marginTop: 8 }}>
          <input aria-label={`Message to ${p.name}`} type="text" value={text} maxLength={160} placeholder={CHIPS[lang][0]} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
          <button className="cta" onClick={() => send()}>Send</button>
        </div>
        <div className="chips" style={{ marginTop: 10 }}>{(thread.current && thread.current.verdict === 'wait' ? PUSH[thread.current.lang] : CHIPS[lang]).map(s => <button key={s} onClick={() => send(s)}>{s}</button>)}</div>
        {state === 'speaking' && <button className="linkbtn" onClick={stopAll}>Stop and end the conversation</button>}
        <div className="toggles">
          <label><input type="checkbox" checked={voice} onChange={e => setVoice(e.target.checked)} /> Speak out loud</label>
          <label><input type="checkbox" checked={crewVoice} disabled={!voice} onChange={e => setCrewVoice(e.target.checked)} /> Let the crew explain after</label>
          <label><input type="checkbox" checked={useAI} onChange={e => setUseAI(e.target.checked)} /> Use AI: {p.name}'s tone and a second listener for danger</label>
          {S.pid === 'custom' && <label><input type="checkbox" checked={!!S.share} onChange={e => up({ share: e.target.checked })} /> Count my questions, without my words or name</label>}
          <label><input type="checkbox" checked={mem.on} onChange={e => up({ mem: { ...mem, on: e.target.checked } })} /> Remember what I tell you, on this phone only</label>
          {(mem.on || Object.keys(mem.by).length > 0) && <button className="linkbtn" style={{ margin: 0 }} onClick={() => up({ mem: { on: false, by: {} } })}>Forget everything</button>}
        </div>
        <p className="danger-line">In danger or thinking about hurting yourself? <a href="tel:988">988</a> (US) · <a href="tel:3114">3114</a> (France) · Emergency: <a href="tel:911">911</a> / <a href="tel:112">112</a></p>
        <p className="note">{p.name} never decides: clinician dates and REBOUND's rules do. With AI phrasing on, the rules' answer and your last few lines go to Workers AI to be re-said in this tone; the reply is used only if it keeps the decision and every date, adds no number and passes the 7 guards. What you write is also screened by AI for signs of danger; it can only raise an alarm, never answer or calm one. With AI off, what you type stays on the phone and only the fixed list listens. Voice typing uses your browser's own service. The replies to warning signs and self-harm are fixed text. Memory is off unless you turn it on; it stays on this phone and Forget everything erases it. Demo.</p>
      </section>
    </>
  );
}
