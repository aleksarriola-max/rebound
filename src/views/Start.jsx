import React from 'react';
import Icon from '../components/Icon.jsx';
import HealSequence from '../components/HealSequence.jsx';
import TheCall from '../components/TheCall.jsx';

export default function Start({ openBrand, loadPersona, startOnboard, openPharm, openPaper, sceneCtx, onAsk, onOpen }) {
  const Entry = ({ i, t, s, onClick }) => <button className="entry" onClick={onClick}><i>{i}</i><div><b>{t}</b><span>{s}</span></div></button>;
  return (
    <>
      <div className="land"><HealSequence /><span className="wm">REBOUND</span><h1>The first system that learns how your skin heals.</h1><p>Your clinic does the procedure. REBOUND gives you the recovery.</p><p style={{ fontSize: 12, marginTop: 10 }}>Prototype with seeded demo data. Education and support only, never a medical assessment.</p></div>
      {sceneCtx && <TheCall c={sceneCtx} onAsk={onAsk} onOpen={onOpen} />}
      <section className="card"><p className="eyebrow">Start with a passport</p>
        <div className="menu">
          <Entry i={<Icon n="qr" />} t="Scan my clinic's QR" s="Demo: Maya, Fitzpatrick V, microneedling" onClick={() => loadPersona('maya')} />
          <Entry i={<Icon n="box" />} t="Scan the box" s="Demo: Cicaplast or Anthelios pack. Jordan, Fitzpatrick II, fractional laser" onClick={() => loadPersona('jordan')} />
          <Entry i={<Icon n="clock" />} t="Start without a clinic" s="Set up in 90 seconds" onClick={startOnboard} />
        </div>
        <h2 className="menu-h">For professionals</h2>
        <div className="menu">
          <Entry i={<Icon n="clinic" />} t="I run a clinic" s="Turn your aftercare sheet into a patient plan and QR" onClick={openPaper} />
          <Entry i={<Icon n="pharmacy" />} t="I am a pharmacist" s="Scan a passport at the counter (demo)" onClick={openPharm} />
          <Entry i={<Icon n="timeline" />} t="I work at the brand" s="What people ask before they open the product (simulation)" onClick={openBrand} />
        </div></section>
      <section className="card"><p className="sub" style={{ margin: 0 }}>Judges: no sign-up needed. Use the Demo day slider inside the app to move through days 1 to 14.</p></section>
    </>
  );
}
