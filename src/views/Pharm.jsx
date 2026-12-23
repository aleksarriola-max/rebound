import React, { useState } from 'react';
import { COUNTER } from '../data.js';

const FR = {
  title: 'Passeport scanné', eyebrow: 'Comptoir pharmacie · démo', counter: 'Au comptoir', pick: 'Choisissez ce que le client allait acheter.',
  pill: { go: 'Oui', wait: 'Pas encore', ask: 'Demander à la clinique' }, read: 'Lire à voix haute',
  wait: (d, f, who) => `Pas aujourd’hui. ${who} a fixé le jour ${d} (${f}) pour cette famille d’ingrédients. Proposez Cicaplast Baume B5+ et Anthelios SPF 50 pour l’instant, et gardez celui-ci pour après cette date.`,
  ask: 'Aucune consigne ne couvre ce produit. Proposez au client de demander à sa clinique avant d’acheter.',
  go: 'Adapté à cette phase. Rappelez la règle du SPF.',
};
export default function Pharm({ c, S, up, exit }) {
  const [lang, setLang] = useState('en');
  const { P, SHELF, statusOf, phaseOf, fmt, dir } = c, day = S.scanned && S.scanned.custom ? S.scanned.day : S.day;
  const sel = COUNTER.find(x => x[0] === S.counter) || COUNTER[0], p = SHELF.find(x => x.id === sel[0]), st = p ? statusOf(p, day) : { k: 'ask', t: 'Ask clinician' };
  const flagged = COUNTER.filter(x => { const q = SHELF.find(y => y.id === x[0]); return q && statusOf(q, day).k !== 'go'; }).length;
  const d = dir('red', day);
  const who = p && p.src === 'c' ? (lang === 'fr' ? 'Sa clinique' : "This customer's clinician") : (lang === 'fr' ? 'La règle de démonstration de REBOUND' : "REBOUND's demo rule");
  const frDate = d => { const x = new Date(2026, 11, 2); x.setDate(x.getDate() + d); return x.toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }); };
  const advice = st.k === 'wait' ? (lang === 'fr' ? FR.wait(p.from, frDate(p.from), who) : `Not today. ${who} set day ${p.from} (${fmt(p.from)}) for this ingredient class. Suggest Cicaplast Baume B5+ and Anthelios SPF 50 for now and keep this one for after that date.`)
    : st.k === 'ask' ? (lang === 'fr' ? FR.ask : 'No instruction covers this. Suggest the customer asks their clinic before buying.') : (lang === 'fr' ? FR.go : 'Fine for this phase. Remind the customer of the SPF rule.');
  const sc = S.scanned, show = sc && sc.priv ? sc.priv : { checkins: true, shelf: true };
  if (sc && sc.bad) return (
    <section className="card"><button className="back" onClick={exit}>‹ Back</button>
      <p className="eyebrow" style={{ marginTop: 8 }}>Pharmacist counter</p>
      <h2>{sc.bad === 'expired' ? 'This passport is no longer shared' : 'This code did not work'}</h2>
      <p className="sub">{sc.bad === 'expired' ? 'The owner chose an expiry date and it has passed. Ask them to share a new link.' : 'Ask the customer to open their passport and show the code again.'}</p></section>);
  return (
    <>
      <section className="card" style={{ background: '#0E1B2B', color: '#fff', border: 0 }}>
        <button className="back" onClick={exit} style={{ color: '#5FD0DC' }}>‹ Back</button>
        <p className="eyebrow" style={{ color: '#9FB0C3', marginTop: 8 }}>Pharmacist counter · demo{sc && sc.priv ? ' · opened from a QR' : ''}</p>
        <h2 style={{ color: '#fff' }}>Passport scanned</h2>
        <p className="sub" style={{ color: '#B9C6D6', margin: 0 }}>{P.name.slice(0, 1)}. · {P.proc} · day {day} · {phaseOf(day).k}</p>
      </section>
      <section className="card"><h2>30-second summary</h2>
        <div className="list">
          <div className="row"><div className="t"><b>Clinician says</b><span>{P.clinic[0].replace(' (review)', '')}</span></div></div>
          {show.checkins && <div className="row"><div className="t"><b>Trend</b><span>{d === 'reversing' ? 'Changed direction today · suggest the clinic call' : d === 'settling' ? 'Settling vs yesterday' : 'Flat vs yesterday'}</span></div></div>}
          {!show.checkins && <div className="row"><div className="t"><b>Trend</b><span>Hidden by the owner's privacy setting</span></div></div>}
          {show.shelf ? <div className="row"><div className="t"><b>Paused now</b><span>{SHELF.filter(x => !x.ask && x.from > day).map(x => x.cls.split(' (')[0]).join(', ') || 'none'}</span></div></div> : <div className="row"><div className="t"><b>Shelf</b><span>Hidden by the owner's privacy setting</span></div></div>}
          {sc && sc.exp && <div className="row"><div className="t"><b>Shared until</b><span>{new Date(sc.exp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span></div></div>}
        </div></section>
      <section className="card"><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h2 style={{ margin: 0 }}>{lang === 'fr' ? FR.counter : 'On the counter'}</h2>
          <span className="seg2" role="group" aria-label="Counter language">{[['en', 'EN'], ['fr', 'FR']].map(([k, l]) => <button key={k} aria-pressed={lang === k} onClick={() => setLang(k)}>{l}</button>)}</span></div>
        <p className="sub">{lang === 'fr' ? FR.pick : 'Pick what the customer was about to buy.'}</p>
        <div className="chips" role="group" aria-label="Counter products">{COUNTER.map(x => <button key={x[0]} aria-pressed={x[0] === sel[0]} onClick={() => up({ counter: x[0] })}>{x[1]}</button>)}</div>
        <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><b>{sel[1]}</b><span className={'pill ' + st.k}>{lang === 'fr' ? FR.pill[st.k] : st.t}</span></div>
        <p className="sub" style={{ marginTop: 6, color: 'var(--ink)' }}>{p ? p.why : ''}</p>
        <div className="explain">{advice}</div>
        <button className="linkbtn" onClick={() => { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(advice); u.lang = lang === 'fr' ? 'fr-FR' : 'en-US'; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); } }}>{lang === 'fr' ? FR.read : 'Read aloud'}</button>
        <p className="note">{flagged} of {COUNTER.length} counter products would have been the wrong purchase right now. Demo shelf, not evidence. The pharmacist cannot change a clinician date.</p></section>
    </>
  );
}
