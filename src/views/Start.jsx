import React from 'react';
import Icon from '../components/Icon.jsx';
import HealSequence from '../components/HealSequence.jsx';
import OneBottle from '../components/OneBottle.jsx';
import DayThree from '../components/DayThree.jsx';
import Limits from '../components/Limits.jsx';
import TheCall from '../components/TheCall.jsx';

export default function Start({ onContact, onDay, day3, onPush, startJudge, openLab, tapPlans, openTap, openBrand, loadPersona, startOnboard, openPharm, openPaper, sceneCtx, onAsk, onOpen }) {
  const Entry = ({ i, t, s, onClick }) => <button className="entry" onClick={onClick}><i>{i}</i><div><b>{t}</b><span>{s}</span></div></button>;
  return (
    <>
      <div className="land lead"><span className="wm">REBOUND</span><h1>The bottle that knows your clinic's date</h1><p>After a skin procedure, tap a cream with your phone. It says yes or not yet.</p></div>
      {tapPlans && <OneBottle plans={tapPlans} onTry={openTap} onPush={onPush} />}
      {day3 && <DayThree c={day3} onContact={onContact} onOpen={onDay} />}
      <section className="fromsheet"><h2>Where does the date come from?</h2><p>From the clinic's own sheet. AI reads it, fixed rules check every number, and a clinician confirms before the patient gets a plan.</p><button className="cta sec" onClick={openPaper}>Turn a clinic sheet into a plan</button></section>
      <div className="land why"><HealSequence /><h2>Why wait? Under the surface, skin is still rebuilding.</h2><p style={{ fontSize: 12 }}>An illustration, not a medical image. Prototype with seeded demo data. Education and support only, never a medical assessment.</p></div>
      {startJudge && <section className="card judge-in"><button className="cta sec" onClick={startJudge}>Judging? Guide me, 90 seconds</button></section>}
      <Limits />
      <details className="card fold roles"><summary><b>Everything else</b><span>Set up your own recovery, clinics, pharmacists, brand</span></summary>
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
          <Entry i={<Icon n="box" />} t="I create products" s="An agent that looks for what recovering skin still needs (simulation)" onClick={openLab} />
          <Entry i={<Icon n="timeline" />} t="I work at the brand" s="What people ask before they open the product (simulation)" onClick={openBrand} />
        </div></section>
      <section className="card"><p className="sub" style={{ margin: 0 }}>Judges: no sign-up needed. Use the Demo day slider inside the app to move through days 1 to 14.</p></section>
      </details>
    </>
  );
}
