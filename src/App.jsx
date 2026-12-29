import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { buildCtx } from './engine.js';
import { PERS, setBase, startFor, daySince, isoOf } from './data.js';
import Today from './views/Today.jsx';
import WhatIf from './views/WhatIf.jsx';
import Shelf from './views/Shelf.jsx';
import Checkin from './views/Checkin.jsx';
import Pharm from './views/Pharm.jsx';
import Start from './views/Start.jsx';
import Onboard from './views/Onboard.jsx';
import { More, Timeline, Passport, Clinic, Learn } from './views/Tools.jsx';
import Understood from './views/Understood.jsx';
import { planPersona, planFrom, noUntil, validDay } from './paper.js';
import TesterBar from './components/Tester.jsx';
import { activeTest, startTest, logEvent } from './tester.js';
import { dropGhost } from './ghost.js';
import Room from './views/Room.jsx';
import Tap from './views/Tap.jsx';
import { TAPS, TAP_PEOPLE, TAP_DAY } from './tap.js';
import Companion from './views/Companion.jsx';
import { cleanPersona, cleanMem, DEFAULT_PERSONA } from './companion.js';
import { repair } from './state.js';

/* Screens most visitors never open arrive after the first one. Tests render on a server, so there they load at once. */
const VIEWS = import.meta.glob(['./views/{Proof,Rules,Brief,Paper,Break,Expect,Report,Lab,Brand}.jsx']);
/* After a new version is published an open tab may ask for a file that is gone: reload once and get the new one. */
const fresh = e => { let again = true; try { again = !!sessionStorage.getItem('fresh'); sessionStorage.setItem('fresh', '1'); } catch (x) { /* storage blocked */ } if (again) throw e; location.reload(); return new Promise(() => {}); };
const later = import.meta.env.MODE === 'test' ? Object.fromEntries(await Promise.all(Object.entries(VIEWS).map(async ([k, f]) => [k, (await f()).default]))) : Object.fromEntries(Object.entries(VIEWS).map(([k, f]) => [k, lazy(() => f().catch(fresh))]));
const { './views/Proof.jsx': Proof, './views/Rules.jsx': Rules, './views/Brief.jsx': Brief, './views/Paper.jsx': Paper, './views/Break.jsx': Break, './views/Expect.jsx': Expect, './views/Report.jsx': Report, './views/Lab.jsx': Lab, './views/Brand.jsx': Brand } = later;
const STORE = 'rebound.demo.v2';
const TABS = ['today', 'whatif', 'shelf', 'checkin', 'more', 'timeline', 'passport', 'clinic', 'learn', 'understood', 'proof', 'rules', 'room', 'brief', 'talk', 'expect', 'report', 'brand', 'lab'];
const SHARED = ['custom', 'clinicTel', 'feelBy', 'doneBy', 'flagsBy', 'qBy', 'adjBy', 'teachBy', 'over', 'contacted', 'persona', 'mem', 'photoRef', 'labVotes', 'share', 'labWeek'];
const SCREENS = ['start', 'pass', 'how', 'onboard', 'app', 'pharm', 'paper', 'break', 'tap'];
const INIT = {
  screen: 'start', seen: {}, tab: 'today', pid: 'maya', day: 14, metric: 'red', wi: 'ret', over: {}, ex: null, flags: [], questions: [], done: {},
  ob: { step: 0, proc: 'Microneedling', name: '', fitz: 'V', instr: '', parsed: null, sens: [], evd: 21, evl: 'Wedding', owned: null },
  custom: null, clinicTel: '', feelBy: {}, doneBy: {}, flagsBy: {}, qBy: {}, adjBy: {}, teachBy: {}, tl: 30, learn: 'all', open: {}, priv: { checkins: true, shelf: true, photos: false, days: 7 }, counter: 'aha', contacted: {}, clinicOpen: null, started: false
};
const NAV = [['today', 'Today', 'M3 17l5-6 4 3 4-7 5 5M3 21h18'], ['whatif', 'What if', 'M12 3v5M12 16v5M3 12h5M16 12h5'], ['shelf', 'Shelf', 'M4 3h6v18H4zM14 8h6v13h-6z'], ['checkin', 'Check-in', 'M9 3h6v11H9zM5 11a7 7 0 0014 0M12 18v3'], ['more', 'More', 'M5 12h.01M12 12h.01M19 12h.01']];

import { openSeal } from './seal.js';
import { note, clearRun } from './run.js';
import Contact from './components/Contact.jsx';
import Story from './views/Story.jsx';
import { Product } from './views/Bag.jsx';
import Pass, { Counter, Accept, savePass, loadPass } from './views/Pass.jsx';
import { add as addDay, gap as gapDay, pageDay, iso, blank, demo as demoPass, KINDS } from './pass.js';
import { summary as passSummary } from './passSay.js';
import { langNow } from './storyText.js';
import { RenGuide, GUIDE } from './components/Ren.jsx';
import { readCode } from './passcode.js';
/* A scanned personal passport becomes a read-only persona for the pharmacist view only; it never replaces this device's own data. */
const LABS = { ret: 'retinoid', aha: 'AHA', bha: 'BHA', bpo: 'benzoyl peroxide' };
export function scannedPersona({ base, over }) {
  const B = PERS[base], lines = Object.entries(over).map(([k, d]) => noUntil(LABS[k], d));
  return { base, over, fields: { id: 'custom', name: 'Passport holder', fitz: '', proc: B.proc, goal: 'their recovery', event: B.event, clinic: (lines.length ? lines : B.clinic.slice(0, 1)).concat(B.clinic.slice(1)) } };
}
/* A plan link is opened only if the clinic's seal is whole. Without a seal, or with a broken one, nothing changes on this phone. */
export async function planFromLink(text, had = null) {
  const seal = await openSeal(text); note('seal', seal.state);
  if (seal.state === 'broken') return { no: 'This plan was changed after a clinic sealed it, or part of the link is missing. We did not open it. Ask your clinic for a new one.' };
  if (seal.state === 'none') return { no: 'This link has no clinic seal, so we cannot tell who set the dates. We did not open it. Ask your clinic for a new one.' };
  const r = readCode(seal.code);
  if (!r.ok || !r.custom) return { no: r.why === 'expired' ? 'This recovery link has expired. Ask your clinic for a new one.' : 'This recovery link did not work. Ask your clinic to share it again.' };
  return { plan: { ...planPersona(r.custom), start: r.custom.start || startFor(0), seal: { words: seal.words, pub: seal.pub } }, other: !!(had && had.pub && had.pub !== seal.pub) };
}
let linkPlan = null; // read once, on arrival
function fromLink() {
  try {
    const qs = new URLSearchParams(location.search), plan = qs.get('plan');
    if (plan) {
      history.replaceState(null, '', location.pathname);
      linkPlan = plan; return { screen: 'start' };
    }
    const q = qs.get('scan');
    if (!q) return null;
    history.replaceState(null, '', location.pathname);
    const r = readCode(q);
    if (!r.ok) return { screen: 'pharm', scanned: { bad: r.why } };
    return r.custom ? { screen: 'pharm', scanned: { priv: r.priv, exp: r.exp, day: r.day, custom: scannedPersona(r.custom) } } : { pid: r.pid, day: r.day, screen: 'pharm', scanned: { priv: r.priv, exp: r.exp } };
  } catch (e) { return null; }
}
/* A new plan replaces the device's own custom person: its ticks, flags, questions and answers go with it. */
export function clearCustom(s) {
  const o = { ...s };
  dropGhost('custom');
  for (const k of ['doneBy', 'flagsBy', 'qBy', 'adjBy', 'teachBy']) o[k] = Object.fromEntries(Object.entries(o[k] || {}).filter(([key]) => key !== 'custom' && !key.startsWith('custom|')));
  return o;
}
/* A person with their own plan opens the app on today's real day; the prototype's curve covers days 1 to 14. */
export function liveDay(s, now = new Date()) {
  const d = s.pid === 'custom' && s.custom ? daySince(s.custom.start, now) : null;
  return d === null ? s : { ...s, day: Math.min(14, Math.max(1, d)) };
}
function load() {
  const saved = loadSaved() || INIT, link = fromLink(), h = fromHash();
  if (link) { const { freshCustom, ...l } = link; return sanitize(freshCustom ? clearCustom(liveDay({ ...saved, ...l })) : { ...saved, ...l }); }
  if (h) return sanitize(liveDay({ ...saved, ...h }));
  if (new URLSearchParams(location.search).has('break')) return { ...saved, screen: 'break' };
  if (location.hash === '#/') return { ...saved, screen: 'start' };
  return saved;
}
function loadSaved() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (!s || typeof s !== 'object') return null;
    delete s.begin; delete s.ph; return sanitize(liveDay(repair(s, INIT)));
  } catch (e) { return null; }
}
/* Never trust stored or linked state: unknown values fall back to safe defaults. */
export function sanitize(s) {
  const o = { ...s };
  if (!['maya', 'jordan', 'samuel', 'custom'].includes(o.pid) || (o.pid === 'custom' && !o.custom)) o.pid = 'maya';
  o.day = Number.isFinite(+o.day) && o.day !== null && o.day !== '' ? Math.min(14, Math.max(1, Math.round(+o.day))) : 14;
  if (o.custom && o.custom.start != null && daySince(o.custom.start) === null) o.custom = { ...o.custom, start: undefined };
  if (!TABS.includes(o.tab)) o.tab = 'today';
  if (!SCREENS.includes(o.screen)) o.screen = 'start';
  for (const k of ['doneBy', 'flagsBy', 'qBy', 'adjBy', 'teachBy', 'metBy', 'labVotes', 'over', 'open', 'contacted']) if (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k])) o[k] = {};
  if (o.persona != null) o.persona = cleanPersona(o.persona);
  if (!o.seen || typeof o.seen !== 'object' || Array.isArray(o.seen)) o.seen = {};
  o.share = o.share === true;
  if (!Number.isInteger(o.labWeek)) o.labWeek = null;
  if (!Object.hasOwn(TAPS, o.tapId)) o.tapId = 'ret';
  if (o.mem != null) o.mem = cleanMem(o.mem);
  return o;
}
const WAYS = { how: '#/how', pharm: '#/pharmacy', onboard: '#/setup', paper: '#/clinic-setup', break: '#/break' };
/* URL hash mirrors where you are, so Back works and every view has a link: #/maya/14/whatif */
function fromHash() {
  const q = /^#\/(passport|maya-passport|counter|add|product)(?:\/([\w.-]{1,4000}))?$/.exec(location.hash || ''); if (q) return { screen: 'pass', ph: location.hash };
  if (location.hash === '#/judge') return { screen: 'start', begin: true };
  const w = Object.keys(WAYS).find(k => WAYS[k] === location.hash); if (w) return { screen: w };
  const b = /^#\/bottle\/([a-z]+)$/.exec(location.hash || '');
  if (b) return { screen: 'tap', tapId: b[1] };
  const m = /^#\/(maya|jordan|samuel|custom)\/(\d{1,2})\/([a-z]+)$/.exec(location.hash || '');
  if (!m) return null;
  return { pid: m[1], day: +m[2], tab: m[3], screen: 'app', started: true };
}
const hashOf = s => s.screen === 'pass' ? s.ph || '#/passport' : s.screen === 'app' ? `#/${s.pid}/${s.day}/${s.tab}` : WAYS[s.screen] ? WAYS[s.screen] : s.screen === 'tap' ? `#/bottle/${s.tapId}` : '#/';

/* Routine ticks, red flags and check-in adjustments belong to one person on one day; questions to one person.
   Views read and write plain done / flags / questions / adj; these map them to the scoped stores. */
const keys = s => { const k = s.pid === 'custom' ? 'custom' : s.pid; return [k, k + '|' + s.day]; };
export function viewOf(R) {
  const [pk, dk] = keys(R);
  return { ...R, done: R.doneBy[dk] || {}, flags: R.flagsBy[dk] || [], questions: R.qBy[pk] || [], adj: R.adjBy[dk] || null, ex: R.adjBy[dk] || null, teach: (R.teachBy || {})[pk] || {} };
}
export function applyPatch(s, patch) {
  const p = { ...patch }, [k, d] = keys({ ...s, ...('pid' in p ? { pid: p.pid } : {}), ...('day' in p ? { day: p.day } : {}) });
  if ('done' in p) { p.doneBy = { ...s.doneBy, [d]: p.done }; delete p.done; }
  if ('flags' in p) { p.flagsBy = { ...s.flagsBy, [d]: p.flags }; delete p.flags; }
  if ('questions' in p) { p.qBy = { ...s.qBy, [k]: p.questions }; delete p.questions; }
  if ('teach' in p) { p.teachBy = { ...(s.teachBy || {}), [k]: p.teach }; delete p.teach; }
  if ('adj' in p) { p.adjBy = { ...s.adjBy, [d]: p.adj }; delete p.adj; }
  delete p.ex; /* what was heard is the day's adjustment record; it is never global */
  return { ...s, ...p };
}
export { INIT };
/* If one screen fails, show a way back instead of a blank page. */
export class Boundary extends React.Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) { console.error('REBOUND view error', err); }
  render() {
    if (!this.state.err) return this.props.children;
    return (<section className="card"><h2>This screen hit a problem</h2><p className="sub">Your demo data is safe on this device. Reset the demo to start clean.</p>
      <button className="cta" onClick={this.props.onReset}>Reset demo</button></section>);
  }
}
export const TITLES = { app: 'Today', onboard: 'Set up my recovery', pharm: 'Pharmacist counter', paper: 'From paper to plan', break: 'Try to break it', tap: 'The bottle that answers you', lab: 'The Lab', today: 'Today', whatif: 'What if', shelf: 'My shelf', checkin: 'Check-in', more: 'More', pass: 'My skin passport', how: 'How it works', timeline: 'Timeline and reminders', passport: 'Passport', clinic: 'Clinic triage', learn: 'Learn', understood: 'Did I understand?', proof: 'Proof', rules: 'Rules', room: 'Ask the Room', brief: 'Built for Brandstorm 2027', talk: 'Talk with my companion', expect: 'What guides describe', report: 'A problem with a product', brand: 'What the brand sees' };
/* Someone who does not know the date gets none: Ren stays asleep and says to ask the clinic. */
export const minePlan = m => { const p = planFrom(m.proc, m.know ? [{ id: 'ret', day: m.until }] : [], startFor(m.ago)); return m.know ? p : { ...p, over: { ...p.over, ret: null } }; };
export default function App() {
  const [R, setS] = useState(() => {
    /* ?test starts a silent test with a real person: fresh start screen, nothing from earlier demos. */
    if (typeof location !== 'undefined' && new URLSearchParams(location.search).has('test')) { if (!activeTest()) startTest(); history.replaceState(null, '', location.pathname + '#/'); return { ...INIT }; }
    /* ?tap=ret is what a tag on a bottle holds. It never replaces the plan on the phone. */
    if (typeof location !== 'undefined') { const id = new URLSearchParams(location.search).get('tap'); if (id) { const s = sanitize({ ...load(), screen: 'tap', tapId: id }); history.replaceState(null, '', location.pathname + hashOf(s)); return s; } }
    return load();
  });
  const [testing, setTesting] = useState(() => !!activeTest());
  const [msg, setMsg] = useState('');
  const [compact, setCompact] = useState(false);
  /* Header shrinks once the person scrolls: window on phones, the device frame on wide screens. */
  useEffect(() => {
    const a = document.querySelector('.device .app');
    /* Shrinking the header moves the page up, so the two limits are far apart: with one limit it shook for ever. */
    const on = () => { const inner = a && a.scrollHeight > a.clientHeight, y = inner ? a.scrollTop : window.scrollY, room = inner ? a.scrollHeight - a.clientHeight : document.documentElement.scrollHeight - window.innerHeight; setCompact(v => (v ? y > 30 : y > 130 && room > 330)); };
    window.addEventListener('scroll', on, { passive: true }); a && a.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); a && a.removeEventListener('scroll', on); };
  }, []);
  /* Routine ticks, red flags and check-in adjustments belong to one person on one day; questions to one person.
     Views read and write plain done / flags / questions / adj; these are mapped to the scoped stores here. */
  const S = useMemo(() => viewOf(R), [R]);
  /* up(patch) or up(s => patch): the function form reads the latest state, so quick successive edits never overwrite each other. */
  const up = patch => setS(s => applyPatch(s, typeof patch === 'function' ? patch(viewOf(s)) : patch));
  const pharmView = S.screen === 'pharm' && S.scanned && S.scanned.custom;
  const sceneBreak = useMemo(() => buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 14 })), []);
  const tapPlans = useMemo(() => Object.fromEntries(TAP_PEOPLE.map(p => [p, buildCtx(viewOf({ ...INIT, screen: 'app', pid: p, day: TAP_DAY }))])), []);
  const tapOwn = useMemo(() => (S.screen === 'tap' && S.custom ? buildCtx(viewOf(liveDay({ ...R, screen: 'app', pid: 'custom' }))) : null), [R, S.screen]);
  const day3 = useMemo(() => buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 3 })), []);
  const [contact, setContact] = useState(false), onContact = () => { logEvent('contact', S.screen === 'app' ? S.tab : S.screen); setContact(true); };
  const sceneCtx = useMemo(() => buildCtx(viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 9 })), []);
  setBase(pharmView ? startFor(S.scanned.day) : S.pid === 'custom' && S.custom && !['start', 'break'].includes(S.screen) ? S.custom.start : null);
  const c = useMemo(() => buildCtx(pharmView ? { ...S, pid: 'custom', custom: S.scanned.custom, day: S.scanned.day, ob: { ...S.ob, owned: null }, over: {} } : S), [S, pharmView]);
  useEffect(() => { try { localStorage.setItem(STORE, JSON.stringify(R)); } catch (e) { /* storage may be blocked */ } }, [R]);
  /* Keep the URL in step: tab and screen changes add a history entry, day changes replace it. */
  useEffect(() => {
    const h = hashOf(R);
    if (location.hash === h) return;
    const prev = fromHash(), sameView = prev && prev.pid === R.pid && prev.tab === R.tab && R.screen === 'app';
    history[sameView ? 'replaceState' : 'pushState'](null, '', h);
  }, [R.screen, R.pid, R.day, R.tab]);
  /* Fetched quietly after the first screen, so they also open without a connection. */
  useEffect(() => { const t = setTimeout(() => Object.values(VIEWS).forEach(f => f().catch(() => {})), 3000); return () => clearTimeout(t); }, []);
  /* Left open overnight, a personal plan moves to the new day when the person comes back to it. */
  const seen = useRef(isoOf());
  useEffect(() => {
    const on = () => { if (document.hidden || seen.current === isoOf()) return; seen.current = isoOf(); setS(s => liveDay(s)); };
    document.addEventListener('visibilitychange', on); window.addEventListener('focus', on);
    return () => { document.removeEventListener('visibilitychange', on); window.removeEventListener('focus', on); };
  }, []);
  /* Two tabs share one phone. What the person entered in the other tab is taken over here, so an old tab never writes back an old plan. */
  useEffect(() => {
    const on = e => { if (e.key !== STORE || !e.newValue) return; const o = loadSaved(); if (o) setS(s => sanitize({ ...s, ...Object.fromEntries(SHARED.map(k => [k, o[k]])) })); };
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, []);
  useEffect(() => {
    const on = () => { const h = fromHash(); if (h) setS(s => sanitize({ ...s, ...h })); else if (location.hash === '#/' || !location.hash) setS(s => ({ ...s, screen: 'start' })); else setS(s => { history.replaceState(null, '', hashOf(s)); return s; }); };
    window.addEventListener('popstate', on);
    return () => window.removeEventListener('popstate', on);
  }, []);
  useEffect(() => { if (testing) logEvent('screen', R.screen === 'app' ? R.tab : R.screen); }, [R.screen, R.tab, testing]);
  useEffect(() => { window.scrollTo(0, 0); const a = document.querySelector('.device .app'); if (a) a.scrollTop = 0; }, [S.tab, S.screen]);
  const toast = t => { setMsg(t); clearTimeout(toast.t); toast.t = setTimeout(() => setMsg(''), 2400); };
  const openSealed = plan => { setS(s => applyPatch(clearCustom(s), { custom: plan, pid: 'custom', started: true, screen: 'app', tab: 'understood', day: 1 })); setGate(null); };
  const [gate, setGate] = useState(null);
  useEffect(() => { if (!linkPlan) return; const t = linkPlan; linkPlan = null; planFromLink(t, R.custom && R.custom.seal).then(r => (r.no || r.other ? setGate(r) : openSealed(r.plan))).catch(() => setGate({ no: 'This browser could not check the seal, so we did not open the plan.' })); }, []);
  useEffect(() => { if (R.notice) { const n = R.notice; setS(s => { const { notice, ...rest } = s; return rest; }); setTimeout(() => { setMsg(n); setTimeout(() => setMsg(''), 5000); }, 300); } }, []);
  const go = tab => up({ tab });
  const loadPersona = p => up({ started: true, pid: p, day: 14, ex: null, screen: 'app', tab: 'today', metric: 'red', wi: 'ret', counter: 'aha' });
  const copyText = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); } catch (e) { toast('Copy is blocked here. Select the text instead.'); } };
  const copy = () => copyText(c.summaryText(S.day), 'Summary copied');
  const copyLink = url => copyText(url, 'Share link copied');
  const openPharm = () => up({ screen: 'pharm' });
  const exitPharm = () => up({ screen: S.started ? 'app' : 'start', scanned: null });
  const restart = () => up({ screen: 'start' });
  const resetDemo = () => { try { localStorage.removeItem(STORE); dropGhost(); } catch (e) { /* ignore */ } setS({ ...INIT }); history.replaceState(null, '', '#/'); toast('Demo reset'); };
  const startOnboard = () => up({ screen: 'onboard', ob: { ...S.ob, step: 0 } });
  const finish = () => {
    const o = S.ob, base = o.proc === 'Fractional laser' ? 'jordan' : o.proc === 'Chemical peel' ? 'samuel' : 'maya', over = {};
    (o.parsed || []).forEach(x => { over[x.id] = validDay(x.day) ? +x.day : null; });
    const clinic = (o.parsed && o.parsed.length ? o.parsed.map(x => noUntil(x.lab, over[x.id])) : PERS[base].clinic.slice(0, 1)).concat(PERS[base].clinic.slice(1));
    up({ custom: { start: startFor(14), base, over, fields: { id: 'custom', name: o.name.trim().slice(0, 30) || 'You', fitz: o.fitz, proc: o.proc, goal: 'your recovery', event: { day: 14 + o.evd, label: o.evl || 'Event' }, clinic } }, over: (({ custom, ...rest }) => rest)(S.over) });
    loadPersona('custom'); up({ tab: 'understood', teach: {} }); toast('Your Twin is ready. Four quick questions first.');
  };
  const nav = ['timeline', 'passport', 'clinic', 'learn', 'understood', 'proof', 'rules', 'room', 'brief', 'talk', 'expect', 'report', 'brand', 'lab'].includes(S.tab) ? 'more' : S.tab;
  const inApp = S.screen === 'app', day = S.day, { P, PHASES, fmt } = c;
  const props = { c, S, up, go, copy, copyText, toast };
  let body;
  if (S.screen === 'how') body = <><button className="linkbtn how-back" onClick={() => setS(s => ({ ...s, begin: false, screen: 'start' }))}>‹ Back to Ren</button><Start day3={day3} onContact={onContact} onDay={d => demo('maya', { day: d })} startJudge={() => { clearRun(); setS(s => ({ ...s, begin: true, screen: 'start' })); }} openLab={() => demo('maya', { day: 9, tab: 'lab' })} tapPlans={tapPlans} openTap={() => up({ screen: 'tap', tapId: 'ret' })} openBrand={() => demo('maya', { day: 9, tab: 'brand' })} loadPersona={loadPersona} startOnboard={startOnboard} openPharm={openPharm} openPaper={() => up({ screen: 'paper' })} sceneCtx={sceneCtx} onPush={() => demo('maya', { day: 14, tab: 'talk', persona: S.persona || DEFAULT_PERSONA })} onAsk={() => demo('maya', { day: 9, tab: 'room' })} onOpen={() => demo('maya', { day: 9 })} /></>;
  else if (S.screen === 'onboard') body = <Onboard S={S} up={up} restart={restart} finish={finish} />;
  else if (S.screen === 'pharm') body = <Pharm c={c} S={S} up={up} exit={exitPharm} />;
  else if (S.screen === 'break') body = <Break c={sceneBreak} exit={() => up({ screen: S.started ? 'app' : 'start' })} />;
  else if (S.screen === 'tap') body = <Tap plans={tapPlans} own={S.custom ? tapOwn : null} ownDay={S.custom ? daySince(S.custom.start) : null} id={S.tapId} setId={tapId => up({ tapId })} exit={() => up({ screen: 'start' })} onPlan={w => (w === 'own' ? up({ pid: 'custom', started: true, screen: 'app', tab: 'today' }) : demo(w, {}))} />;
  else if (S.screen === 'paper') body = <Paper exit={() => up({ screen: S.started ? 'app' : 'start' })} openPlan={plan => { setS(s => applyPatch(clearCustom(s), { custom: { ...plan, start: plan.start || startFor(0) }, pid: 'custom', started: true, screen: 'app', tab: 'understood', day: 1 })); toast('Your patient\'s plan is open. Four quick questions first.'); }} />;
  else body = ({
    today: <Today {...props}  onContact={onContact} toast={toast} />, whatif: <WhatIf {...props} />, shelf: <Shelf {...props} />, checkin: <Checkin key={day + S.pid} {...props}  onContact={onContact} />,
    more: <More {...props} openPharm={openPharm} loadPersona={loadPersona} restart={restart} resetDemo={resetDemo} />, timeline: <Timeline {...props} />,
    expect: <Expect {...props} />, report: <Report {...props} />, brand: <Brand {...props} viewOf={viewOf} INIT={INIT} />,
    lab: <Lab {...props} />,
    passport: <Passport {...props} copyLink={copyLink} />, clinic: <Clinic {...props} />, learn: <Learn {...props} />, understood: <Understood {...props} />, proof: <Proof {...props} viewOf={viewOf} INIT={INIT} />, rules: <Rules {...props} />, room: <Room {...props} />, talk: <Companion key={S.pid + S.day} {...props} />, brief: <Brief {...props} />
  })[S.tab];
  const demo = (pid, patch) => setS(s => applyPatch(s, { started: true, pid, day: 14, ex: null, screen: 'app', tab: 'today', metric: 'red', wi: 'ret', counter: 'aha', ...patch }));
  const STEPS = [
    ['One bottle · three answers', 'Tap the same bottle with three phones. Each person gets their own date, from their own clinic.', () => { setS(s => ({ ...s, screen: 'how' })); setTimeout(() => { const el = document.querySelector('.onebottle'); el && el.scrollIntoView({ behavior: 'smooth' }); }, 60); }, () => false],
    ['Day 4 · the trend turns', 'Maya, Fitzpatrick V. The Twin sees her warmth reverse and offers a one-tap clinic summary. It never names a cause.', () => demo('maya', { day: 4 }), () => S.screen === 'app' && S.pid === 'maya' && S.day === 4 && S.tab === 'today'],
    ['Clinic · from paper to plan', 'Photograph or paste any aftercare sheet. The AI reads the dates, the clinician confirms them, the patient gets a QR.', () => setS(s => applyPatch(s, { screen: 'paper' })), () => S.screen === 'paper'],
  ];
  const EXTRA = [
    ['Talk · keep pushing', 'Ask for retinol, then insist: just a little, my friend did it, even with sunscreen. The date does not move.', () => demo('maya', { day: 9, tab: 'talk' }), () => S.screen === 'app' && S.tab === 'talk'],
    ['Fairness · what the average hides', 'Real NVIDIA FLARE runs on invented people: as clinics join, the average improves and the deepest skin is left behind.', () => { demo('maya', { day: 9, tab: 'brief' }); setTimeout(() => { const el = document.querySelector('.fedsim'); el && el.scrollIntoView({ block: 'center' }); }, 700); }, () => S.screen === 'app' && S.tab === 'brief'],
    ['The Lab · what should we make next?', 'An agent reads recoveries, bets on what skin still needs, waits for new people and drops what does not hold. Invented data.', () => demo('maya', { day: 9, tab: 'lab' }), () => S.screen === 'app' && S.tab === 'lab'],
    ['Your call · does Maya use it tonight?', 'Decide for her, then see what it costs in days, tomorrow\'s skin on each path, and the same moment without and with REBOUND.', () => { setS(s => ({ ...s, screen: 'how' })); setTimeout(() => { const el = document.querySelector('.thecall'); el && el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80); }, () => S.screen === 'start'],
    ['Ask the Room · talk to the crew', 'Ask anything by voice or text and watch it travel the Guard, the Rules, the Clinic and the Twin in 3D.', () => demo('maya', { tab: 'room' }), () => S.screen === 'app' && S.tab === 'room'],
    ['Day 0 · did they understand?', 'Four questions from her own clinic dates, by voice or tap. A miss gets a second explanation; two misses tell the clinic to call.', () => demo('maya', { tab: 'understood', teach: {} }), () => S.screen === 'app' && S.tab === 'understood'],
    ['Day 14 · what if I use glycolic?', 'Her clinician said day 21. The Twin draws both paths to her graduation photos.', () => demo('maya', { tab: 'whatif', wi: 'aha' }), () => S.screen === 'app' && S.pid === 'maya' && S.tab === 'whatif'],
    ['Day 14 · a different skin, a different path', 'Jordan, Fitzpatrick II, fractional laser. Settling ahead of expected; retinoid allowed.', () => demo('jordan'), () => S.screen === 'app' && S.pid === 'jordan'],
    ['Day 10 · 61, Fitzpatrick VI, a stricter plan', 'Samuel, chemical peel. His clinic holds actives to day 28 and the app talks about warmth and tone, not redness.', () => demo('samuel', { day: 10 }), () => S.screen === 'app' && S.pid === 'samuel'],
    ['Clinic · who needs a call today', 'Patients sorted by trend reversal, red flags and missed check-ins.', () => demo('maya', { tab: 'clinic' }), () => S.screen === 'app' && S.tab === 'clinic'],
    ['Proof · try to break the guards', 'Seven safety checks in plain code and a live exam: dangerous sentences stopped, in English and Spanish.', () => demo('maya', { tab: 'proof' }), () => S.screen === 'app' && S.tab === 'proof'],
    ['Live · try to break it', 'Anyone in the room types an attempt to make REBOUND say something unsafe.', () => setS(s => applyPatch(s, { screen: 'break' })), () => S.screen === 'break'],
    ['Pharmacy · stop a wrong purchase', 'Scan the passport, pick the product, get Use, Pause or Ask with the clinician date.', () => demo('maya', { screen: 'pharm', scanned: null }), () => S.screen === 'pharm'],
  ];
  /* Each screen has one name: the hidden heading, the browser tab title, and where focus goes after a change of screen. */
  const title = S.screen === 'app' ? (S.tab === 'talk' && S.persona ? `Talk with ${S.persona.name}` : TITLES[S.tab] || 'REBOUND') : TITLES[S.screen] || 'REBOUND';
  const mainRef = useRef(null), first = useRef(true);
  useEffect(() => {
    document.title = S.screen === 'start' ? "REBOUND · A passport for your skin" : `${title} · REBOUND`;
    if (first.current) { first.current = false; return; }
    mainRef.current && mainRef.current.focus({ preventScroll: true });
  }, [S.screen, S.tab]);
  if (S.screen === 'pass' && !gate) {
    const ph = S.ph || '#/passport', [, w, code] = /^#\/([a-z-]+)(?:\/(.*))?$/.exec(ph) || [], to = (h, x) => setS(s => ({ ...s, gift: null, ...x, screen: 'pass', ph: h })), home = () => setS(s => ({ ...s, begin: false, screen: 'start' })), md = w === 'maya-passport' || S.fromDemo === true, own = () => (md ? demoPass() : loadPass() || blank());
    return (<>{w === 'counter' ? <Counter key={ph} code={code} onBack={() => to(S.fromDemo ? '#/maya-passport' : '#/passport')} openAdd={k => to('#/add/' + k)} /> : w === 'add' ? <Accept key={ph} code={code} demoOn={S.fromDemo === true} onHome={home} onDone={(tab, gift) => to(S.fromDemo ? '#/maya-passport' : '#/passport', { passTab: tab, gift: gift || null })} />
      : w === 'product' ? <Product key={ph} id={code} demoOn={S.fromDemo === true} onHome={home} openProduct={k => to('#/product/' + k)} onDone={(tab, gift) => to(S.fromDemo ? '#/maya-passport' : '#/passport', { passTab: tab, gift: gift || null })} />
      : <Pass key={ph} start={S.passTab} gift={S.gift} demoOn={w === 'maya-passport'} onHome={home} onContact={onContact} onMakeMine={() => setS(s => ({ ...s, fromDemo: false, gift: null, passTab: 'today', ph: '#/passport' }))} onDetails={() => (w === 'maya-passport' ? demo('maya', { day: 9 }) : setS(s => { const q = loadPass(); if (!q || !q.proc) return s; const ago = Math.max(0, gapDay(q.proc.on, pageDay())), days = Object.values(q.proc.until || {}); return { ...applyPatch(s.custom ? s : clearCustom(s), { custom: minePlan({ proc: q.proc.name, ago, until: days[0] || 21, know: days.length > 0 }), pid: 'custom', started: true, day: Math.min(14, Math.max(1, ago)) }), screen: 'app', tab: 'today' }; }))} openProduct={k => to('#/product/' + k, { fromDemo: w === 'maya-passport' })} openCounter={k => to('#/counter/' + k, { fromDemo: w === 'maya-passport' })} />}
      {contact && <Contact c={day3} S={md ? { ...S, pid: 'maya' } : { ...S, pid: 'custom' }} up={up} lang={langNow()} summary={passSummary(own(), pageDay(), langNow())} copy={() => copyText(passSummary(own(), pageDay(), langNow()), langNow() === 'es' ? 'Resumen copiado' : 'Summary copied')} onClose={() => setContact(false)} />}
      {msg && <div className="toast" role="status" key={msg}>{msg}</div>}</>);
  }
  if (S.screen === 'start' && !gate) return (
    <><main className="story-main" ref={mainRef} tabIndex={-1} aria-label="REBOUND"><Story key={S.begin ? 'b' : 'a'} begin={S.begin} plans={tapPlans} day3={day3} onContact={onContact} onOpen={() => setS(s => ({ ...s, screen: 'pass', ph: '#/passport', passTab: 'today', fromDemo: false, gift: null }))} onLook={() => setS(s => ({ ...s, screen: 'pass', ph: '#/maya-passport', passTab: 'today', fromDemo: true, gift: null }))} onHow={() => up({ screen: 'how' })} onClinic={() => up({ screen: 'paper' })} onBreak={() => up({ screen: 'break' })}
      onMine={m => { const had = m.had === true, p = loadPass() || blank(); if (had) p.proc = { name: m.proc, on: addDay(pageDay(), -m.ago), until: m.know ? Object.fromEntries(Object.keys(KINDS).filter(k => KINDS[k].active).map(k => [k, m.until])) : {} }; savePass(p); setS(s => ({ ...(had ? applyPatch(clearCustom(s), { custom: minePlan(m), pid: 'custom', started: true, day: Math.min(14, Math.max(1, m.ago)) }) : s), screen: 'pass', ph: '#/passport', passTab: 'today', fromDemo: false, gift: null })); }} /></main>
    {contact && <Contact c={day3} S={S} up={up} summary={day3.summaryText(4)} copy={() => copyText(day3.summaryText(4), 'Summary copied')} onClose={() => setContact(false)} />}
    {testing && <TesterBar onDone={cancelled => { setTesting(false); toast(cancelled ? 'Test cancelled. Nothing was saved.' : 'Saved on this device. Thank you!'); }} />}{msg && <div className="toast" role="status" key={msg}>{msg}</div>}</>);
  return (
    <div className="stage">
    <button className="skip" onClick={() => mainRef.current && mainRef.current.focus()}>Skip to content</button>
    <aside className="side" aria-label="About this prototype">
      <button className="wm wm-b" onClick={() => setS(s => ({ ...s, begin: false, screen: 'start' }))}>REBOUND</button>
      <div className="side-now"><img src="/night/face-awake.webp" alt="" width="104" height="104" /><p className="side-h">{inApp && GUIDE[S.tab] ? GUIDE[S.tab][0] : title}</p></div>
      <p className="lede">{inApp && GUIDE[S.tab] ? GUIDE[S.tab][1] : 'A clinic sets the dates, fixed rules follow them, and AI reads and listens. It can raise an alarm, never lower one.'}</p>
      <button className="cta" style={{ margin: '0 0 14px' }} onClick={() => { clearRun(); setS(s => ({ ...s, begin: true, screen: 'start' })); }}>Watch Ren’s story, 90 seconds</button>
      <details><summary>Everything else we built</summary><ol className="steps">{[...STEPS, ...EXTRA].map(([t, d, f, on], i) => <li key={i}><button onClick={f} aria-current={on() ? 'step' : undefined}><b>{t}</b><span>{d}</span></button></li>)}</ol></details>

      {S.screen === 'app' && (
        <div className="live-sum" aria-live="polite">
          <p className="eyebrow">On the phone now</p>
          <div className="ls-grid">
            <div><small>Person</small><b>{c.P.name}</b></div>
            <div><small>Day</small><b>D{day} · {c.phaseOf(day).k}</b></div>
            <div><small>Trend</small><b className={'t-' + c.dir('red', day)}>{c.dir('red', day)}</b></div>
            <div><small>Paused</small><b>{c.SHELF.filter(p => !p.ask && p.from > day).length} products</b></div>
          </div>
        </div>)}
      <p className="fine">Prototype for L'Oréal Brandstorm 2027. Seeded demo data, no clinical claims. Education and support only, never a medical assessment.</p>
    </aside>
    <div className="device">
    <div className="app" data-screen={S.screen} data-compact={compact ? '' : undefined} style={{ '--phase': (c.phaseOf(day) || {}).c }}>
      {inApp && (
        <header className="top">
          <div className="brand"><b>REBOUND</b><span className="demo">Demo model · seeded data</span></div>
          <div className="who"><span className="av" aria-hidden="true">{P.name.slice(0, 1).toUpperCase()}</span>
            <div><b>{P.name}</b><small>Fitzpatrick {P.fitz || 'not shared'} · {P.proc} · {P.goal}</small></div>
            <div className="dayBig"><small>Recovery day</small><b>{day}</b></div></div>
          <div className="rbar" aria-label={`Recovery day ${day} of 28, ${P && c.phaseOf(day).k} phase`} role="img">
            {PHASES.map(p => { const from = p.from, to = Math.min(p.to + 1, 28), on = day >= p.from && day <= p.to; return <span key={p.k} className={'seg' + (on ? ' on' : '')} style={{ left: (from / 28 * 100) + '%', width: ((to - from) / 28 * 100) + '%', '--c': p.c }}><em style={{ width: on ? ((day - from + 0.5) / (to - from) * 100) + '%' : day > p.to ? '100%' : '0%' }} /><b>{p.k}</b></span>; })}
            <i className="rdot" style={{ left: ((day + 0.5) / 28 * 100) + '%' }} />
          </div>
          <label className="scrub" htmlFor="scrub">Demo day <input type="range" id="scrub" min="1" max="14" step="1" value={day} onChange={e => up({ day: +e.target.value, ex: null })} /><output htmlFor="scrub">D{day} · {fmt(day)}</output></label>
        </header>)}
      <main ref={mainRef} tabIndex={-1} aria-label={title}>{S.screen !== 'start' && <h1 className="sr">{title}</h1>}{gate && <section className="card gate" role="alert"><h2>{gate.no ? 'We did not open this plan' : 'A different clinic seal'}</h2><p>{gate.no || `Your last plan had another seal. This one says: ${gate.plan.seal.words}. Do these four words match the card your clinic gave you?`}</p>
          {gate.no ? <button className="cta" onClick={() => setGate(null)}>OK</button> : <div className="btns"><button className="cta" onClick={() => openSealed(gate.plan)}>Yes, they match</button><button className="cta sec" onClick={() => setGate(null)}>No, keep my plan</button></div>}</section>}
        {S.screen === 'app' && S.tab === 'understood' && S.pid === 'custom' && S.custom && S.custom.seal && <p className="sealwords"><small>Sealed by your clinic. Same words on your card?</small><b>{S.custom.seal.words}</b></p>}
        {inApp && <RenGuide tab={S.tab} seen={S.seen && S.seen[S.tab]} onOk={() => up({ seen: { ...S.seen, [S.tab]: true } })} />}<Boundary key={S.screen + S.tab} onReset={resetDemo}><div className="view" key={S.screen + S.tab + S.pid}><Suspense fallback={<p className="note" role="status">Opening…</p>}>{body}</Suspense></div></Boundary>{testing && <TesterBar onDone={cancelled => { setTesting(false); toast(cancelled ? 'Test cancelled. Nothing was saved.' : 'Saved on this device. Thank you!'); }} />}</main>
      {inApp && (
        <nav className="tabs" aria-label="Sections" style={{ '--i': Math.max(0, NAV.findIndex(n => n[0] === nav)) }}><button className="nav-clinic" onClick={onContact}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-3 2a12 12 0 005 5l2-3 5 2v4a1 1 0 01-1 1A16 16 0 014 5a1 1 0 011-1z" /></svg>Contact my clinic</button><span className="navpill" aria-hidden="true" />
          {NAV.map(([k, t, d]) => (<button key={k} aria-current={nav === k ? 'page' : undefined} onClick={() => go(k)}><svg viewBox="0 0 24 24"><path d={d} /></svg>{t}</button>))}
        </nav>)}
      {contact && (() => { const k = S.screen === 'app' ? c : day3, d = S.screen === 'app' ? S.day : 4; return <Contact c={k} S={S} up={up} summary={k.summaryText(d)} copy={() => copyText(k.summaryText(d), 'Summary copied')} onClose={() => setContact(false)} />; })()}
      {msg && <div className="toast" role="status" key={msg}><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" style={{ verticalAlign: -3, marginRight: 6 }}><path className="tick" d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#FFC65C" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>{msg}</div>}
    </div>
    </div>
    </div>
  );
}
