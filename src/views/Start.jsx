import React from 'react';
import PhaseRing from '../components/PhaseRing.jsx';

export default function Start({ loadPersona, startOnboard, openPharm }) {
  const Entry = ({ i, t, s, onClick }) => <button className="entry" onClick={onClick}><i>{i}</i><div><b>{t}</b><span>{s}</span></div></button>;
  return (
    <>
      <div className="land"><span className="wm">REBOUND</span><h1>The first system that learns how your skin heals.</h1><p>Your clinic does the procedure. REBOUND gives you the recovery.</p><p style={{ fontSize: 12, marginTop: 10 }}>Prototype with seeded demo data. Education and support only, never a medical assessment.</p></div>
      <section className="card"><p className="eyebrow">Four phases, one path</p><PhaseRing mode="loop" /></section>
      <section className="card"><p className="eyebrow">Start with a passport</p>
        <div className="menu">
          <Entry i="QR" t="Scan my clinic's QR" s="Demo: Maya, Fitzpatrick V, microneedling" onClick={() => loadPersona('maya')} />
          <Entry i="BOX" t="Scan the box" s="Demo: Cicaplast or Anthelios pack. Jordan, Fitzpatrick II, fractional laser" onClick={() => loadPersona('jordan')} />
          <Entry i="90s" t="Start without a clinic" s="Set up in 90 seconds" onClick={startOnboard} />
          <Entry i="RX" t="I am a pharmacist" s="Scan a passport at the counter (demo)" onClick={openPharm} />
        </div></section>
      <section className="card"><p className="sub" style={{ margin: 0 }}>Judges: no sign-up needed. Use the Demo day slider inside the app to move through days 1 to 14.</p></section>
    </>
  );
}
