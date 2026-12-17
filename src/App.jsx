import React, { useEffect, useMemo, useState } from 'react';
import { buildCtx } from './engine.js';
import { PERS } from './data.js';
import Today from './views/Today.jsx';
import WhatIf from './views/WhatIf.jsx';
import Shelf from './views/Shelf.jsx';
import Checkin from './views/Checkin.jsx';
import Pharm from './views/Pharm.jsx';
import Start from './views/Start.jsx';
import Onboard from './views/Onboard.jsx';
import { More, Timeline, Passport, Clinic, Learn } from './views/Tools.jsx';

const STORE = 'rebound.demo.v1';
const INIT = {
  screen: 'start', tab: 'today', pid: 'maya', day: 14, metric: 'red', wi: 'ret', over: {}, ex: null, flags: [], questions: [], done: {},
  ob: { step: 0, proc: 'Microneedling', name: '', fitz: 'V', instr: '', parsed: null, sens: [], evd: 21, evl: 'Wedding', owned: null },
  custom: null, tl: 30, learn: 'all', open: {}, priv: { checkins: true, shelf: true, photos: false, days: 7 }, counter: 'aha', contacted: {}, clinicOpen: null, started: false
};
const NAV = [['today', 'Today', 'M3 17l5-6 4 3 4-7 5 5M3 21h18'], ['whatif', 'What if', 'M12 3v5M12 16v5M3 12h5M16 12h5'], ['shelf', 'Shelf', 'M4 3h6v18H4zM14 8h6v13h-6z'], ['checkin', 'Check-in', 'M9 3h6v11H9zM5 11a7 7 0 0014 0M12 18v3'], ['more', 'More', 'M5 12h.01M12 12h.01M19 12h.01']];

function load() { try { const s = JSON.parse(localStorage.getItem(STORE) || 'null'); return s ? { ...INIT, ...s } : INIT; } catch (e) { return INIT; } }

export default function App() {
  const [S, setS] = useState(load);
  const [msg, setMsg] = useState('');
  const up = patch => setS(s => ({ ...s, ...patch }));
  const c = useMemo(() => buildCtx(S), [S]);
  useEffect(() => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* storage may be blocked */ } }, [S]);
  useEffect(() => { window.scrollTo(0, 0); }, [S.tab, S.screen]);
  const toast = t => { setMsg(t); clearTimeout(toast.t); toast.t = setTimeout(() => setMsg(''), 2400); };
  const go = tab => up({ tab });
  const loadPersona = p => up({ started: true, pid: p, day: 14, ex: null, flags: [], screen: 'app', tab: 'today', metric: 'red', wi: 'ret', counter: 'aha' });
  const copyText = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); } catch (e) { toast('Copy is blocked here. Select the text instead.'); } };
  const copy = () => copyText(c.summaryText(S.day), 'Summary copied');
  const copyLink = id => copyText(`https://rebound.example/p/${id} (demo link, expires in ${S.priv.days} days)`, 'Demo link copied');
  const openPharm = () => up({ screen: 'pharm' });
  const exitPharm = () => up({ screen: S.started ? 'app' : 'start' });
  const restart = () => up({ screen: 'start' });
  const startOnboard = () => up({ screen: 'onboard', ob: { ...S.ob, step: 0 } });
  const finish = () => {
    const o = S.ob, base = o.proc === 'Fractional laser' ? 'jordan' : 'maya', over = {};
    (o.parsed || []).forEach(x => { over[x.id] = x.day; });
    const clinic = (o.parsed && o.parsed.length ? o.parsed.map(x => `No ${x.lab} until day ${x.day}.`) : PERS[base].clinic.slice(0, 1)).concat(PERS[base].clinic.slice(1));
    up({ custom: { base, over, fields: { id: 'custom', name: o.name.trim() || 'You', fitz: o.fitz, proc: o.proc, goal: 'your recovery', event: { day: 14 + o.evd, label: o.evl || 'Event' }, clinic } }, over: { ...S.over, custom: null } });
    loadPersona('custom'); toast('Your Twin is ready. Curves use seeded demo data.');
  };
  const nav = ['timeline', 'passport', 'clinic', 'learn'].includes(S.tab) ? 'more' : S.tab;
  const inApp = S.screen === 'app', day = S.day, { P, PHASES, fmt } = c;
  const props = { c, S, up, go, copy, toast };
  let body;
  if (S.screen === 'start') body = <Start loadPersona={loadPersona} startOnboard={startOnboard} openPharm={openPharm} />;
  else if (S.screen === 'onboard') body = <Onboard S={S} up={up} restart={restart} finish={finish} />;
  else if (S.screen === 'pharm') body = <Pharm c={c} S={S} up={up} exit={exitPharm} />;
  else body = ({
    today: <Today {...props} />, whatif: <WhatIf {...props} />, shelf: <Shelf {...props} />, checkin: <Checkin key={day + S.pid} {...props} />,
    more: <More {...props} openPharm={openPharm} loadPersona={loadPersona} restart={restart} />, timeline: <Timeline {...props} />,
    passport: <Passport {...props} copyLink={copyLink} />, clinic: <Clinic {...props} />, learn: <Learn {...props} />
  })[S.tab];
  return (
    <div className="app" data-screen={S.screen}>
      {inApp && (
        <header className="top">
          <div className="brand"><b>REBOUND</b><span className="demo">Demo model · seeded data</span></div>
          <div className="who"><span className="av" aria-hidden="true">{P.name.slice(0, 1).toUpperCase()}</span>
            <div><b>{P.name}</b><small>Fitzpatrick {P.fitz || 'not shared'} · {P.proc} · {P.goal}</small></div>
            <div className="dayBig"><small>Recovery day</small><b>{day}</b></div></div>
          <div className="phases" aria-label="Recovery phases">{PHASES.map(p => { const on = day >= p.from && day <= p.to; return <span key={p.k} className={'ph ' + (on ? 'on' : '')} style={on ? { background: p.c } : undefined}>{p.k}</span>; })}</div>
          <label className="scrub" htmlFor="scrub">Demo day <input type="range" id="scrub" min="1" max="14" step="1" value={day} onChange={e => up({ day: +e.target.value, ex: null })} /><output htmlFor="scrub">D{day} · {fmt(day)}</output></label>
        </header>)}
      <main>{body}</main>
      {inApp && (
        <nav className="tabs" aria-label="Sections">
          {NAV.map(([k, t, d]) => (<button key={k} aria-current={nav === k ? 'page' : undefined} onClick={() => go(k)}><svg viewBox="0 0 24 24"><path d={d} /></svg>{t}</button>))}
        </nav>)}
      {msg && <div className="toast" role="status">{msg}</div>}
    </div>
  );
}
