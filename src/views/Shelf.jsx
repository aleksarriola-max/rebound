import React, { useState } from 'react';
import { INTER, CATALOG, SHELF_T, PIDX } from '../data.js';
import Empty from '../components/Empty.jsx';
import Icon from '../components/Icon.jsx';
import Kit from '../components/Kit.jsx';
import LabelCheck from '../components/LabelCheck.jsx';
import { rulesFor, STATUS_LABEL } from '../rules.js';
const KIND = { cl: 'cleanser', ha: 'serum', pcg: 'serum', nia: 'serum', vc: 'serum', mo: 'cream', cica: 'cream', spf: 'sun', aha: 'active', ret: 'active', bha: 'active', bpo: 'active', scr: 'mask', clay: 'mask', aze: 'active' };

export default function Shelf({ c, S }) {
  const { SHELF, statusOf } = c, day = S.day;
  const have = id => SHELF.some(p => p.id === id);
  const [q, setQ] = useState('');
  const RULES = rulesFor(c);
  const pi = PIDX[S.pid === 'custom' && S.custom ? S.custom.base : c.P.id] || 0;
  const rule = k => SHELF.find(p => p.id === k) || (t => t && { ...t, from: t.f[pi], src: t.s[pi] })(SHELF_T.find(t => t.id === k));
  const hits = q.trim().length < 2 ? [] : CATALOG.filter(([n, b]) => (n + ' ' + b).toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6);
  return (
    <>
      <section className="card"><p className="eyebrow">My shelf · {SHELF.length} products</p><h2>Use, pause or ask</h2><p className="sub">Ingredient classes were read from the labels. Confirm each read before relying on it. Day {day} plan.</p><p className="brandline">L'Oréal Dermatological Beauty · La Roche-Posay · CeraVe · Vichy · SkinCeuticals · Skinbetter Science</p></section>
      <section className="card"><h2>Check before you buy</h2><p className="sub">Type a product. REBOUND checks its ingredient class against your clinician's dates and the rules.</p>
        <input type="search" aria-label="Search a product" placeholder="Try retinol, vitamin C, Effaclar…" value={q} onChange={e => setQ(e.target.value)} />
        {hits.length > 0 && <div className="list" style={{ marginTop: 6 }}>{hits.map(([n, b, k]) => {
          const r = rule(k), st = r ? statusOf(r, day) : { k: 'ask', t: 'Ask clinician' };
          return (<div className="row" key={n}><div className="t"><b>{n}</b><span>{b} · {r ? r.cls : 'Unknown class'}{r && st.k === 'wait' ? ` · ${r.src === 'c' ? 'clinician' : 'rule'} date, ${c.fmt(r.from)}` : ''}</span></div><span className={'pill ' + st.k}>{st.t}</span></div>);
        })}</div>}
        {q.trim().length >= 2 && !hits.length && <Empty art="search" title="Not in this demo catalogue">Ask your clinic or pharmacist, and check the label for retinoids, acids or benzoyl peroxide.</Empty>}
      </section>
      <Kit c={c} S={S} />
      <LabelCheck c={c} S={S} />
      {[['go', 'Use'], ['wait', 'Pause'], ['ask', 'Ask clinician']].map(([k, t]) => {
        const items = SHELF.filter(p => statusOf(p, day).k === k); if (!items.length) return null;
        return (<section className="card" key={k}><h2>{t} · {items.length}</h2><div className="list">{items.map(p => {
          const s = statusOf(p, day);
          return (<div className={'row prod st-' + s.k} key={p.id}><span className="pico" aria-hidden="true"><img src={`/3d/kind-${KIND[p.id] || 'serum'}.webp`} alt="" loading="lazy" onError={e => { e.currentTarget.style.display = 'none'; }} /><Icon n={KIND[p.id] || 'serum'} size={20} /></span><div className="t"><b>{p.name}</b><span>{p.brand} · {p.cls}</span>
            <span style={{ display: 'block', color: 'var(--ink)', marginTop: 2 }}>{p.why}</span>
            {(r => r && <span className="src"><i className={'st ' + r.status} />{STATUS_LABEL[r.status]} · {r.source} · {r.date}</span>)(RULES.find(r => r.id === p.id))}</div><span className={'pill ' + s.k}>{s.t}</span></div>);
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
