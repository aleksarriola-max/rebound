import React, { useEffect, useRef, useState } from 'react';
import Scene from '../components/Scene.jsx';
import { STORY, langNow } from '../storyText.js';
import { tapOf } from '../tap.js';
import { band } from '../engine.js';
import { readClinic } from '../ai.js';
import { play, setSound, soundOn } from '../chime.js';
import { note } from '../run.js';
import { logEvent } from '../tester.js';

/* Ren sleeps until the clinic's date. One question per screen, and the answer happens in the scene.
   Every date and yes or no comes from the same code the app uses. */
const ORDER = ['home', 'ask', 'tap', 'morn', 'sheet', 'nights', 'pass', 'mine'], LAST = ORDER.length - 1;
/* what the scene plays: [clip, 'start' to wait on its first picture] */
const SHOW = { home: ['sleep'], ask: ['sleep'], no: ['no'], cream: ['wait'], tap: ['sleep'], tapped: ['tap'], morn: ['calm', 'start'], calm: ['calm'], worse: ['worse'], sheet: ['sleep'], set: ['sleep'], nights: ['sleep'], wake: ['wake'], pass: ['stamp', 'start'], stamped: ['stamp'], mine: ['stamp', 'end'] };
const PART = { no: 'ask', cream: 'ask', tapped: 'tap', calm: 'morn', worse: 'morn', set: 'sheet', wake: 'nights', stamped: 'pass' };
const PREV = { ask: 'home', no: 'ask', cream: 'ask', tap: 'ask', tapped: 'tap', morn: 'tap', calm: 'morn', worse: 'morn', sheet: 'morn', set: 'sheet', nights: 'sheet', wake: 'nights', pass: 'nights', stamped: 'pass', mine: 'pass' };
const TUNE = { no: 'no', cream: 'soft', tapped: 'tap', calm: 'soft', worse: 'worry', wake: 'wake', stamped: 'thud' };
const FACE = { maya: 'Maya', ren: 'Ren', awake: 'Ren', jar: 'Calma' };

function Mini({ c, worse, t }) {
  const N = 8, X = d => 6 + d * 36, Y = v => 84 - v * 9, line = f => Array.from({ length: N + 1 }, (_, d) => `${X(d)},${Y(f(d)).toFixed(1)}`).join(' '), e = d => c.E('red', d), a = d => (d < 4 ? c.A('red', d) : worse ? c.A('red', 4) : e(4) + .25);
  return (<svg className="mini" viewBox="0 0 300 92" role="img" aria-label={`${t.exp}, ${t.me}`}>
    <polygon points={line(d => e(d) + band(e(d))) + ' ' + Array.from({ length: N + 1 }, (_, i) => N - i).map(d => `${X(d)},${Y(Math.max(0, e(d) - band(e(d)))).toFixed(1)}`).join(' ')} className="b" />
    <polyline points={line(e)} className="x" /><polyline points={[0, 1, 2, 3, 4].map(d => `${X(d)},${Y(a(d)).toFixed(1)}`).join(' ')} className={'r' + (worse ? ' w' : '')} pathLength="1" /><circle cx={X(4)} cy={Y(a(4))} r="6" className={worse ? 'w' : ''} />
    <text x="294" y={Y(e(8)) - 12} textAnchor="end">{t.exp}</text><text x={X(4) + 12} y={Y(a(4)) - 6} className="m">{t.me}</text></svg>);
}

export default function Story({ plans, day3, begin, onContact, onMine, onLook, onOpen, onHow, onClinic, onBreak }) {
  const [lang, setLang] = useState(langNow), [at, setAt] = useState(begin ? 'ask' : 'home'), [snd, setSnd] = useState(soundOn), [night, setNight] = useState(4), [read, setRead] = useState(null), [auto, setAuto] = useState(false);
  const [me, setMe] = useState({ had: null, proc: 'Microneedling', ago: 3, until: 21, know: true });
  const t = STORY[lang], part = PART[at] || at, step = ORDER.indexOf(part), head = useRef(null), first = useRef(true), alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { document.documentElement.lang = lang; return () => { document.documentElement.lang = 'en'; }; }, [lang]);
  const pick = l => { setLang(l); try { localStorage.setItem('rebound.lang', l); } catch (e) { /* storage blocked */ } };
  const go = k => { play(TUNE[k] || 'pop'); setAt(k); setAuto(false); if (k === 'nights') setNight(4); if (k === 'sheet') setRead(null); logEvent('story', k); if (k === 'worse') note('worse'); };
  useEffect(() => { if (first.current) { first.current = false; return; } window.scrollTo(0, 0); head.current && head.current.focus({ preventScroll: true }); }, [at]);
  /* the dates: Maya's own plan, asked the same way a tag asks it */
  const ret = d => tapOf(plans.maya, 'ret', d), until = ret(3).from, left = d => Math.max(0, until - d);
  useEffect(() => { if (at !== 'nights' || !auto) return; const id = setInterval(() => setNight(n => { if (n < until) play('tick'); return Math.min(until, n + 1); }), 110); return () => clearInterval(id); }, [auto, at]);
  useEffect(() => { if (at === 'nights' && night >= until) { const id = setTimeout(() => go('wake'), 250); return () => clearTimeout(id); } }, [night, at]);
  const doRead = async () => { setRead('busy'); play('read'); const wait = new Promise(r => setTimeout(r, 1500)), said = STORY.en.sheet.paper.slice(1, 3).join(' '); const r = await Promise.race([readClinic(said), new Promise(z => setTimeout(() => z(null), 6000))]); await wait; if (!alive.current) return; note('paper'); setRead(r && r.src === 'ai' && r.items.some(i => i.id === 'ret' && +i.day === until) ? 'ai' : 'here'); play('pop'); };
  const x = t[at === 'home' || at === 'mine' ? 'ask' : at], say = typeof x.say === 'function' ? x.say(at === 'no' ? until : left(3)) : x.say;
  const now = at === 'nights' && night >= until ? ['sleep'] : SHOW[at], mineLeft = me.until - me.ago;
  /* the phone: drag it up to Ren, or press it */
  const [drag, setDrag] = useState(null);
  const phone = { onPointerDown: e => { e.currentTarget.setPointerCapture(e.pointerId); setDrag({ x0: e.clientX, y0: e.clientY, x: 0, y: 0 }); }, onPointerMove: e => drag && setDrag({ ...drag, x: e.clientX - drag.x0, y: e.clientY - drag.y0 }), onPointerUp: e => { if (!drag) return; const far = Math.hypot(drag.x, drag.y) > 60; setDrag(null); if (far) { const s = document.querySelector('.story .scene').getBoundingClientRect(); if (e.clientX > s.left && e.clientX < s.right && e.clientY > s.top && e.clientY < s.bottom) go('tapped'); } }, onPointerCancel: () => setDrag(null) };
  const num = (k, lo, hi, label) => (<div className="num"><button aria-label={`${label} −`} disabled={me[k] <= lo} onClick={() => { play('tick'); setMe({ ...me, [k]: me[k] - 1 }); }}>−</button><output>{me[k]}</output><button aria-label={`${label} +`} disabled={me[k] >= hi} onClick={() => { play('tick'); setMe({ ...me, [k]: me[k] + 1 }); }}>+</button></div>);
  const big = (label, f, more) => <button className="big" onClick={f} {...more}>{label}</button>;
  return (
    <div className="story" data-at={at} data-day={['morn', 'calm', 'worse', 'wake'].includes(at) ? '' : undefined}>
      <header className="st-top"><button className="st-logo" onClick={() => go('home')} aria-label={`REBOUND. ${t.home}`}>REBOUND</button>
        <div><button className="st-ic" aria-pressed={snd} aria-label={t.sound} onClick={() => { setSound(!snd); setSnd(!snd); if (!snd) play('pop'); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" />{snd ? <path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" className="o" /> : <path d="M16.5 9.5l5 5m0-5l-5 5" className="o" />}</svg></button>
          <div className="st-lang" role="group" aria-label="Language">{['en', 'es'].map(l => <button key={l} aria-pressed={lang === l} onClick={() => pick(l)}>{l.toUpperCase()}</button>)}</div></div></header>
      <Scene now={now[0]} at={now[1]} alt={t.alt[now[0]]}>
        {at !== 'mine' && at !== 'home' && part !== 'sheet' && <p className="st-chip" key={part + (at === 'wake')}>{['morn', 'calm', 'worse'].includes(at) ? t.day(4) : at === 'wake' ? t.day(until) : t.night(at === 'nights' ? night : part === 'pass' ? 5 : 3)}</p>}
        {now[0] === 'sleep' && <span className="zzz" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>}
        {at === 'tap' && <span className="ping" aria-hidden="true" />}
        {part === 'sheet' && <div className={'paper' + (read === 'busy' ? ' scan' : '') + (at === 'set' ? ' done' : '')}>{t.sheet.paper.map((l, i) => (i === 0 ? <b key={i}>{l}</b> : <p key={i} className={i === 1 && read && read !== 'busy' ? 'hit' : ''}>{l}</p>))}{at === 'set' && <em>{t.sheet.okd}</em>}</div>}
        {at === 'wake' && <span className="confetti" aria-hidden="true">{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--d': `${.6 + (i % 7) * .09}s`, '--r': `${i * 47}deg`, '--c': ['#FFC65C', '#F27A4B', '#8EE6B4', '#7C93FF', '#FFF3E0'][i % 5] }} />)}</span>}
      </Scene>
      <section className="st-panel" aria-live="polite">
        {step > 0 && <div className="st-steps"><button className="st-back" onClick={() => go(PREV[at])}>‹ {t.back}</button><ol aria-label={t.step(step, LAST)}>{ORDER.slice(1).map((k, i) => <li key={k} className={i + 1 < step ? 'done' : i + 1 === step ? 'now' : ''} />)}</ol><span>{step}/{LAST}</span></div>}
        <div className="st-body" key={at}>
          {at === 'home' ? <>
            <h1 ref={head} tabIndex={-1}>{t.title}</h1><p className="st-lead">{t.lead}</p>{big(t.go, () => go('ask'))}<p className="st-hint">{t.hint} <button onClick={onOpen}>{t.skip}</button></p><p className="st-fine">{t.who}</p>
          </> : at === 'mine' ? <>
            <h1 ref={head} tabIndex={-1} className="st-h2">{t.mine.h}</h1>
            <p className="st-q">{t.mine.q0}</p><div className="st-opts">{[[true, t.mine.yes], [false, t.mine.no]].map(([v, l]) => <button key={l} aria-pressed={me.had === v} onClick={() => { play('pop'); setMe({ ...me, had: v }); }}>{l}</button>)}</div>
            {me.had && <>
            <p className="st-q">{t.mine.q1}</p><div className="st-opts three">{Object.entries(t.mine.procs).map(([k, l]) => <button key={k} aria-pressed={me.proc === k} onClick={() => { play('pop'); setMe({ ...me, proc: k }); }}>{l}</button>)}</div>
            <div className="st-two"><p className="st-q">{t.mine.q2}</p>{num('ago', 0, 28, t.mine.q2)}</div>
            <div className="st-two"><p className="st-q">{t.mine.q3} <button className="st-link" onClick={() => setMe({ ...me, know: !me.know })}>{me.know ? t.mine.dk : t.mine.know}</button></p>{me.know && num('until', 1, 90, t.mine.q3)}</div>
            <p className="st-now" key={String(me.know) + mineLeft}><img src={me.know && mineLeft <= 0 ? '/night/face-awake.webp' : '/night/face-ren.webp'} alt="" width="56" height="56" />{me.know ? t.mine.now(mineLeft) : t.mine.ask}</p>
            </>}
            {big(t.mine.b, () => onMine(me), { disabled: me.had === null })}<p className="st-hint">{t.mine.keep}</p><button className="st-ghost" onClick={onLook}>{t.mine.look}</button>
            <p className="st-foot"><button onClick={onHow}>{t.more.how}</button><button onClick={onClinic}>{t.more.clinic}</button><button onClick={onBreak}>{t.more.brk}</button></p>
          </> : <>
            <div className="st-say"><img src={`/night/face-${x.who}.webp`} alt="" width="72" height="72" /><div><b>{FACE[x.who]}</b><p ref={head} tabIndex={-1}>{say.split(' ').map((w, i) => <span key={i} style={{ animationDelay: `${.15 + i * .045}s` }}>{w} </span>)}</p></div></div>
            {x.q && <h1 className="st-ask">{x.q}</h1>}
            {at === 'ask' && <div className="st-opts"><button onClick={() => go('no')}>{x.use}</button><button onClick={() => go('cream')}>{x.wait}</button></div>}
            {at === 'no' && big(x.b, () => go('cream'))}
            {at === 'cream' && big(x.b, () => go('tap'))}
            {at === 'tap' && <button className="big phone" {...phone} onClick={() => go('tapped')}><i aria-hidden="true" style={drag ? { transform: `translate(${drag.x}px,${drag.y}px) scale(1.9)`, animation: 'none' } : undefined} />{x.b}</button>}
            {at === 'tapped' && <>{big(x.b, () => go('morn'))}<p className="st-fine">{x.fine}</p></>}
            {at === 'morn' && <div className="st-opts three">{['calm', 'same', 'worse'].map(k => <button key={k} data-k={k} onClick={() => go(k === 'worse' ? 'worse' : 'calm')}>{x[k]}</button>)}</div>}
            {(at === 'calm' || at === 'worse') && <><Mini c={day3} worse={at === 'worse'} t={t.chart} />{big(x.b, () => go('sheet'))}{at === 'worse' ? <button className="st-ghost" onClick={onContact}>{x.call}</button> : <button className="st-ghost" onClick={() => go('worse')}>{x.alt}</button>}</>}
            {at === 'sheet' && (!read || read === 'busy' ? big(read ? x.busy : x.b, doRead, { disabled: !!read }) : <><ul className="st-checks"><li>{read === 'ai' ? x.ai : x.aiOff}</li><li>{x.rule}</li><li className="open">{x.person}</li></ul>{big(x.ok, () => { go('set'); play('stamp'); })}</>)}
            {at === 'set' && big(x.b, () => go('nights'))}
            {at === 'nights' && <><div className="st-nights"><b key={night}>{left(night)}</b><span>{t.asleep(left(night))}</span></div><input type="range" min="4" max={until} value={night} aria-label={x.aria} onChange={e => { setAuto(false); play('tick'); setNight(+e.target.value); }} style={{ '--p': `${(night - 4) / (until - 4) * 100}%` }} />{big(x.b, () => setAuto(true), { disabled: auto })}</>}
            {at === 'wake' && big(x.b, () => go('pass'))}
            {at === 'pass' && big(x.b, () => go('stamped'))}
            {at === 'stamped' && big(x.b, () => go('mine'))}
          </>}
        </div>
      </section>
    </div>);
}
