import React from 'react';
import { INTER } from '../data.js';

export default function Shelf({ c, S }) {
  const { SHELF, statusOf } = c, day = S.day;
  const have = id => SHELF.some(p => p.id === id);
  return (
    <>
      <section className="card"><p className="eyebrow">My shelf · {SHELF.length} products</p><h2>Use, pause or ask</h2><p className="sub">Ingredient classes were read from the labels. Confirm each read before relying on it. Day {day} plan.</p></section>
      {[['go', 'Use'], ['wait', 'Pause'], ['ask', 'Ask clinician']].map(([k, t]) => {
        const items = SHELF.filter(p => statusOf(p, day).k === k); if (!items.length) return null;
        return (<section className="card" key={k}><h2>{t} · {items.length}</h2><div className="list">{items.map(p => {
          const s = statusOf(p, day);
          return (<div className="row" key={p.id}><div className="t"><b>{p.name}</b><span>{p.brand}{p.ldb ? " · L'Oréal Dermatological Beauty" : ''} · {p.cls}</span>
            <span style={{ display: 'block', color: 'var(--ink)', marginTop: 2 }}>{p.why}</span>
            <span style={{ fontSize: 11 }}>Decided by {p.src === 'c' ? 'clinician' : p.src === 'r' ? 'rule' : 'nobody yet'} · label read confirmed</span></div><span className={'pill ' + s.k}>{s.t}</span></div>);
        })}</div></section>);
      })}
      <section className="card">
        <h2>Interactions on my shelf</h2>
        <p className="sub">Checked across everything I own, including paused items, so a clash is caught before it happens.</p>
        <div className="list">{INTER.filter(r => r.ids.every(have)).map(r => (
          <div className="row" key={r.ids.join()}><div className="t"><b>{r.ids.map(i => SHELF.find(p => p.id === i).cls.split(' (')[0]).join(' + ')}</b><span style={{ color: 'var(--ink)' }}>{r.text}</span></div><span className="pill ask">When back</span></div>))}</div>
        <p className="note">Sustainability: a shelf check before buying is meant to prevent wrong purchases. No saving is claimed here. The interviews will measure how many products people bought and then paused.</p>
      </section>
    </>
  );
}
