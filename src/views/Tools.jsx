import QRCode from 'qrcode';
import { makeCode, shareUrl } from '../passcode.js';
import React from 'react';
import Icon from '../components/Icon.jsx';
import { questionsFor } from '../teach.js';
import { PATIENTS, LEARN } from '../data.js';
import Support from '../components/Support.jsx';
import { clinicMessage } from '../buddy.js';
import { TesterResults } from '../components/Tester.jsx';

const Back = ({ go }) => <button className="back" onClick={() => go('more')}>‹ More</button>;

export function More({ c, S, up, go, openPharm, loadPersona, restart, resetDemo }) {
  const { P } = c;
  const Item = ({ t, s, tab, i, onClick }) => <button className="entry" onClick={onClick || (() => go(tab))}><i>{i}</i><div><b>{t}</b><span>{s}</span></div></button>;
  return (
    <>
      <section className="card"><p className="eyebrow">More</p><h2>{P.name} · {P.proc}</h2><p className="sub">{P.age ? `${P.age} · ${P.gender} · ` : ''}Fitzpatrick {P.fitz || 'not shared'} · {P.goal}</p></section>
      <h2 className="menu-h">For me</h2>
      <div className="menu">
        <Item t={`Talk with ${S.persona ? S.persona.name : 'your companion'}`} s="A voice you name, hands-free; the crew speaks, the rules decide" tab="talk" i={<Icon n="learn" />} />
        <Item t="Ask the Room" s="Talk to REBOUND's crew in 3D" tab="room" i={<Icon n="shield" />} />
        <Item t="Is this what usually happens?" s="What published guides describe for my procedure and day" tab="expect" i={<Icon n="book" />} />
        <Item t="Did I understand?" s="Four questions from my clinic dates, by voice or tap" tab="understood" i={<Icon n="check" />} />
        <Item t="Timeline and reminders" s="My dates, my calendar, and someone who helps" tab="timeline" i={<Icon n="timeline" />} />
        <Item t="Passport" s="Share a summary with my clinic or pharmacist" tab="passport" i={<Icon n="passport" />} />
        <Item t="A problem with a product" s="Tell the company that makes it, in one clear message" tab="report" i={<Icon n="shield" />} />
        <Item t="Learn" s="Short education cards by phase" tab="learn" i={<Icon n="learn" />} />
      </div>
      <h2 className="menu-h">For the clinic, the pharmacy and the brand</h2>
      <div className="menu">
        <Item t="Clinic triage (demo)" s="What the clinic sees each morning" tab="clinic" i={<Icon n="clinic" />} />
        <Item t="Pharmacist counter (demo)" s="Scan a passport, check what is on the counter" i={<Icon n="pharmacy" />} onClick={openPharm} />
        <Item t="What the brand sees (simulation)" s="Counts and gaps for L'Oréal's teams, never people" tab="brand" i={<Icon n="timeline" />} />
      </div>
      <h2 className="menu-h">About this project</h2>
      <div className="menu">
        <Item t="Built for Brandstorm 2027" s="The brief, Responsible AI and NVIDIA, point by point" tab="brief" i={<Icon n="book" />} />
        <Item t="Proof" s="Safety checks and the live exam" tab="proof" i={<Icon n="shield" />} />
        <Item t="Rules" s="Where every decision comes from" tab="rules" i={<Icon n="book" />} />
      </div>
      {S.pid === 'custom' && <section className="card"><h2>Help answer better</h2><label className="checkline"><input type="checkbox" checked={!!S.share} onChange={e => up({ share: e.target.checked })} /> Count my questions, without my words or name</label><p className="note">Off unless you turn it on. Each question adds one to a total, such as "retinoids, asked too early, microneedling". Your words, name, photos, warning signs and pregnancy questions are never part of it. It cannot be traced back, so it cannot be removed later either.</p></section>}
      <TesterResults />
      <section className="card"><h2>Switch demo persona</h2>
        <div className="btns"><button className={'cta ' + (S.pid === 'maya' ? 'dark' : 'sec')} onClick={() => loadPersona('maya')}>Maya</button><button className={'cta ' + (S.pid === 'jordan' ? 'dark' : 'sec')} onClick={() => loadPersona('jordan')}>Jordan</button><button className={'cta ' + (S.pid === 'samuel' ? 'dark' : 'sec')} onClick={() => loadPersona('samuel')}>Samuel</button></div>
        <button className="cta sec" style={{ marginTop: 8 }} onClick={restart}>Back to start screen</button>
        <button className="linkbtn" onClick={resetDemo}>Reset all demo data on this device</button></section>
    </>
  );
}

export function Timeline({ c, S, up, go, copyText, toast }) {
  const { PHASES, SHELF, P, EVENT, fmt } = c, day = S.day, R = S.tl;
  const groups = {};
  SHELF.filter(p => !p.ask && p.from > 0).forEach(p => { (groups[p.from] = groups[p.from] || []).push(p); });
  const ms = [{ d: 0, t: 'Procedure', s: P.proc + '. Protect phase starts.' }, { d: 3, t: 'Repair phase', s: 'Barrier rebuilding.' }, { d: 14, t: 'Transition phase', s: 'Gentle re-introduction begins.' }, { d: 28, t: 'Maintain phase', s: 'Long-term routine.' }];
  Object.keys(groups).forEach(d => ms.push({ d: +d, t: 'Back on the shelf', s: groups[d].map(p => p.cls.split(' (')[0]).join(', ') + (groups[d].some(p => p.src === 'c') ? ' · clinician-confirmed date' : ' · rule date') }));
  ms.push({ d: EVENT.day, t: EVENT.label, s: `${EVENT.day - day} days from today` });
  return (
    <>
      <Back go={go} />
      <section className="card"><p className="eyebrow">Timeline</p><h2>{R} days vs {EVENT.label.toLowerCase()}</h2><p className="sub">Phases, when paused products return and your event date.</p>
        <div className="tabs2">{[14, 30, 90].map(r => <button key={r} aria-pressed={R === r} onClick={() => up({ tl: r })}>{r} days</button>)}</div>
        <div className="track">
          {PHASES.filter(p => p.from < R).map(p => { const w = (Math.min(p.to + 1, R) - p.from) / R * 100; return <span key={p.k} style={{ width: w + '%', color: day >= p.from && day <= p.to ? 'var(--on-phase, #fff)' : 'var(--ink)', background: day >= p.from && day <= p.to ? p.c : `color-mix(in srgb, ${p.c} 22%, var(--card))` }}>{w > 14 ? p.k : ''}</span>; })}
          {day <= R && <div className="mk" style={{ left: day / R * 100 + '%', color: '#0E1B2B' }}>Today D{day}</div>}
          {EVENT.day <= R && <div className="mk" style={{ left: EVENT.day / R * 100 + '%', color: '#C9455E' }}>Event D{EVENT.day}</div>}
        </div></section>
      <section className="card"><h2>Milestones</h2>
        {ms.filter(m => m.d <= R).sort((a, b) => a.d - b.d).map((m, i) => (<div className={'ms ' + (m.d < day ? 'past' : '')} key={i}><div className="d">D{m.d}<small>{fmt(m.d)}</small></div><div><b>{m.t}</b><div className="sub" style={{ margin: 0 }}>{m.s}</div></div></div>))}
        <p className="note">Dates marked clinician-confirmed come from the instructions you confirmed. Everything else is a demo rule.</p></section>
      <Support c={c} S={S} copyText={copyText} toast={toast} />
    </>
  );
}

function qrCells(seed) {
  let x = 0; for (const ch of seed) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
  const out = [];
  for (let r = 0; r < 21; r++) for (let q = 0; q < 21; q++) {
    const f = (a, b) => { const dr = r - a, dc = q - b; return dr >= 0 && dr < 7 && dc >= 0 && dc < 7 ? (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)) : null; };
    let v = f(0, 0); if (v === null) v = f(0, 14); if (v === null) v = f(14, 0); if (v === null) v = rnd() > 0.5;
    out.push(<i key={r * 21 + q} className={v ? 'k' : ''} />);
  }
  return out;
}

export function QR({ text }) {
  const [svg, setSvg] = React.useState('');
  React.useEffect(() => { let on = true; QRCode.toString(text, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0E1B2B', light: '#FFFFFF' } }).then(x => on && setSvg(x)); return () => { on = false; }; }, [text]);
  return <div className="qrreal" role="img" aria-label="Scannable passport QR code" dangerouslySetInnerHTML={{ __html: svg }} />;
}
export function Passport({ c, S, up, go, copyLink, copy }) {
  const { P, SHELF, phaseOf, fmt, dir } = c, day = S.day, id = 'RBD-' + P.name.toUpperCase().slice(0, 5) + '-1202';
  const Sw = ({ k, t, s }) => <label className="sw2"><span>{t}<small>{s}</small></span><input type="checkbox" role="switch" checked={S.priv[k]} onChange={e => up({ priv: { ...S.priv, [k]: e.target.checked } })} /></label>;
  const paused = SHELF.filter(p => !p.ask && p.from > day).map(p => p.cls.split(' (')[0]).join(', ') || 'none';
  const url = shareUrl(makeCode(S.pid, S.custom, day, S.priv));
  return (
    <>
      <Back go={go} />
      <section className="card"><p className="eyebrow">Recovery passport</p>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}><QR text={url} /><div><h2 style={{ marginBottom: 4 }}>{id}</h2><p className="sub" style={{ margin: 0 }}>Scan with any phone camera. It opens the pharmacist view with only what you chose to share, until {new Date(Date.now() + S.priv.days * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}.</p></div></div></section>
      <section className="card"><h2>What a pharmacist or clinic sees</h2>
        <pre className="sum">{`${P.name} · Fitzpatrick ${P.fitz || 'not shared'} · ${P.proc}
Day ${day} · ${phaseOf(day).k} · ${fmt(day)}
Clinician instructions (confirmed):
${P.clinic.map(x => '• ' + x).join('\n')}
${S.priv.shelf ? 'Paused now: ' + paused : 'Shelf: hidden by privacy setting'}
${S.priv.checkins ? 'Trend vs yesterday: ' + dir('red', day) : 'Check-ins: hidden by privacy setting'}
Photos: ${S.priv.photos ? 'shared by choice' : 'not shared'}`}</pre></section>
      <section className="card"><h2>Privacy controls</h2>
        <Sw k="checkins" t="Share check-in trend" s="Direction of change only, no raw ratings" />
        <Sw k="shelf" t="Share paused products" s="Helps stop a wrong purchase" />
        <Sw k="photos" t="Share photos" s="Off by default. Photos stay on this device." />
        <label className="sw2"><span>Link expires<small>Anyone with the link can read the summary until then</small></span>
          <select style={{ width: 110 }} value={S.priv.days} onChange={e => up({ priv: { ...S.priv, days: +e.target.value } })}><option value="1">1 day</option><option value="7">7 days</option><option value="30">30 days</option></select></label>
        <div className="btns"><button className="cta" onClick={() => copyLink(url)}>Copy share link</button><button className="cta sec" onClick={copy}>Copy summary</button></div>
        <p className="note">The link carries only your recovery day, what you chose to share and the expiry. No name, ratings or photos. Demo personas only; export and delete ship with the production build.</p></section>
    </>
  );
}

export function Clinic({ c, S, up, go, copyText }) {
  /* The demo person appears live, built from what they actually did in this session. */
  const { P, dir, A, fmt } = c, d0 = S.day, rv = dir('red', d0) === 'reversing', q = S.questions || [];
  const checked = !!S.adj || !!(S.over[c.key()] && S.over[c.key()].red && S.over[c.key()].red[d0] !== undefined);
  const TQ = questionsFor(c), T = S.teach || {}, answered = TQ.filter(x => T[x.id]), understood = TQ.filter(x => T[x.id] && T[x.id].ok).length;
  const missed = TQ.filter(x => T[x.id] && !T[x.id].ok && T[x.id].tries >= 2);
  const lvl = S.flags.length || rv ? 3 : !checked || missed.length ? 2 : q.length ? 1 : 0;
  const why = [S.flags.length && 'Self-screen: ' + S.flags[0].toLowerCase(), rv && `Trend changed direction on day ${d0}`, missed.length && `Needs a call: missed ${missed.length} instruction${missed.length > 1 ? 's' : ''} twice`, answered.length && `Understood ${understood}/${TQ.length}`, !checked && 'No check-in yet today', q.length && `${q.length} question${q.length > 1 ? 's' : ''} for the clinic`].filter(Boolean).join(' · ') || 'Within the usual band';
  const live = { n: P.name.slice(0, 1).toUpperCase() + '.', live: true, proc: P.proc, day: d0, fz: P.fitz || '–', lvl, why,
    sum: `Day ${d0} (${fmt(d0)}). ${c.M.red.label} ${A('red', d0).toFixed(1)}, ${dir('red', d0)} vs yesterday. ${S.flags.length ? 'Ticked: ' + S.flags.join('; ') + '. ' : 'No red-flag items. '}${q.length ? 'Questions: ' + q.join('; ') + '.' : 'No questions.'}` };
  const sorted = [live, ...PATIENTS].sort((a, b) => b.lvl - a.lvl), call = sorted.filter(p => p.lvl >= 2).length;
  const bands = [0, 190].map((x0, i) => {
    const w = i ? 10 : 26, pts = [];
    for (let d = 0; d <= 14; d++) { const e = 0.5 + 6.8 * Math.exp(-(d - 1) / 3.8) * (d ? 1 : 0.8); pts.push([x0 + 8 + d * 11, 100 - e * 10, w * Math.exp(-d / 9)]); }
    const upP = pts.map((p, j) => (j ? 'L' : 'M') + p[0] + ' ' + (p[1] - p[2])).join(''), loP = pts.slice().reverse().map(p => 'L' + p[0] + ' ' + (p[1] + p[2])).join(''), mid = pts.map((p, j) => (j ? 'L' : 'M') + p[0] + ' ' + p[1]).join('');
    return <g key={i}><path d={upP + loP + 'Z'} fill="rgba(124,135,151,.25)" /><path d={mid} fill="none" stroke="#7C8797" strokeWidth="1.6" strokeDasharray="4 3" /></g>;
  });
  return (
    <>
      <Back go={go} />
      <section className="card"><p className="eyebrow">Clinic triage · demo</p><h2>{call} patient{call === 1 ? '' : 's'} need{call === 1 ? 's' : ''} a call today</h2>
        <p className="sub">Sorted by who needs attention first. Initials only. The patient marked live is the person in this demo; the others are seeded. REBOUND flags a change in direction or a missed check-in, never a condition.</p>
        <div className="list">{sorted.map(p => {
          const col = p.lvl >= 3 ? 'var(--warn)' : p.lvl === 2 ? 'var(--wait)' : p.lvl === 1 ? 'var(--ask)' : 'var(--go)', op = S.clinicOpen === p.n;
          return (<div className="pt" key={p.n}>
            <span className="dot" style={{ background: col }} aria-hidden="true" /><span style={{ flex: 1 }}>
              <button className="pt-head" aria-expanded={op} onClick={() => up({ clinicOpen: op ? null : p.n })}>
                <b style={{ display: 'block' }}>{p.n} · {p.proc} · D{p.day} <span style={{ fontWeight: 400, color: 'var(--mute)' }}>· Fitz {p.fz}</span>{p.live && <span className="live" title="Built from this demo session">Live</span>}</b>
                <span className="sub" style={{ margin: 0, display: 'block' }}>{p.why}</span>
              </button>
              {op && (<><span style={{ display: 'block', marginTop: 6, fontSize: 13, background: 'var(--soft)', borderRadius: 10, padding: 8 }}><b>30-second summary</b><br />{p.sum}</span>
                <button className={'pill ' + (S.contacted[p.n] ? 'go' : 'neutral') + ' chipx'} style={{ marginTop: 6 }} aria-pressed={!!S.contacted[p.n]} onClick={() => up({ contacted: { ...S.contacted, [p.n]: !S.contacted[p.n] } })}>{S.contacted[p.n] ? 'Contacted' : 'Mark contacted'}</button>
                {clinicMessage(p) && <span className="cmsg"><b>Message ready to send</b>{clinicMessage(p)}<button className="linkbtn" style={{ margin: '4px 0 0' }} onClick={() => copyText(clinicMessage(p), 'Message copied')}>Copy message</button></span>}</>)}
            </span></div>);
        })}</div></section>
      <section className="card"><h2>Why clinics keep it</h2>
        <p className="sub">Every consented recovery sharpens the expected curve for that procedure and skin type. More recoveries narrow the usual band, so the "is this normal?" answer gets better for the next patient.</p>
        <svg viewBox="0 0 360 110" className="chart" role="img" aria-label="Illustration of the usual band narrowing as more recoveries are added"><text x="4" y="12" fontSize="10" fill="#5A6778">Few recoveries</text><text x="190" y="12" fontSize="10" fill="#5A6778">Many recoveries</text>{bands}</svg>
        <p className="note">Illustration only. No real dataset exists yet, and no accuracy figure is claimed.</p></section>
    </>
  );
}

export function Learn({ c, S, up, go }) {
  const now = c.phaseOf(S.day).k, f = S.learn === 'all' && !S.learnTouched ? now : S.learn, list = LEARN.map((x, i) => [x, i]).filter(([x]) => f === 'all' || x[1] === f || x[1] === 'All');
  return (
    <>
      <Back go={go} />
      <section className="card"><p className="eyebrow">Learn · {LEARN.length} cards</p><h2>Short, plain, phase-based</h2><p className="sub">Education only. Your clinician's instructions come first.</p>
        <div className="tabs2" style={{ flexWrap: 'wrap' }}>{['all', 'Protect', 'Repair', 'Transition', 'Maintain'].map(k => <button key={k} aria-pressed={f === k} onClick={() => up({ learn: k, learnTouched: true })}>{k === 'all' ? 'All' : k}{k === now ? ' · now' : ''}</button>)}</div>
        {list.map(([x, i]) => (<div className="lc" key={i}><button aria-expanded={!!S.open[i]} onClick={() => up({ open: { ...S.open, [i]: !S.open[i] } })}><span>{x[0]}</span><span className="pill neutral">{x[1]}</span></button>{S.open[i] && <p>{x[2]}</p>}</div>))}</section>
    </>
  );
}
