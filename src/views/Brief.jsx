import React from 'react';
import CostSim from '../components/CostSim.jsx';
import FedSim from '../components/FedSim.jsx';
import { GUARDS } from '../guards.js';
import { CASES } from '../../eval/cases.js';

/* How REBOUND answers the L'Oréal Brandstorm 2027 brief, item by item, with a live link for each claim.
   "Built" means it runs in this prototype. "Designed" means it is planned and not built. */
export const BRIEF = {
  mission: 'Pioneer AI-powered skin health and beauty: bring AI, medical science and human impact together.',
  scope: "L'Oréal Dermatological Beauty: skincare, scalp care, supplements and products that complement aesthetic procedures.",
  fit: 'REBOUND covers the 30 days after an aesthetic procedure, the stage where those products are used and nobody guides the person day by day.',
};

/* Brandstorm scores every project on five equal criteria. Each point is marked:
   built (runs in this prototype), fact (sourced), estimate (our assumption) or designed (planned). */
export const CRITERIA = [
  { k: 'Innovative', points: [
    { s: 'built', t: 'A Healing Twin: your daily check-ins drawn against the usual path for skin like yours, so you see direction, not a score.' },
    { s: 'built', t: 'Rules decide. AI reads the clinic’s sheet and listens for warning signs; it can raise an alarm, never lower one, and a live exam lets anyone try to make it say something unsafe.' },
    { s: 'built', t: 'Ask the Room: a question travels the Guard, the Rules, the Clinic and the Twin in 3D, in English or Spanish.' } ] },
  { k: 'Sustainable', points: [
    { s: 'built', t: 'Check before you buy: a product that is still paused is stopped at the shelf and the pharmacy counter, so it is bought when it can be used.' },
    { s: 'built', t: 'No paper sheet and no photo upload: the plan lives on the phone and photos never leave it.' },
    { s: 'designed', t: 'Refill-first suggestions where the brand offers refills, once a product is back in the routine.' } ] },
  { k: 'Inclusive', points: [
    { s: 'built', t: 'Fitzpatrick I to VI language: warmth and tone for deeper skin, not only redness. Three demo people: 24, 34 and 61; a woman, a non-binary person and a man.' },
    { s: 'built', t: 'The 3D skin matches the person: the healing sequence was rendered three times, for light, medium-deep and deep skin, and on deep skin irritation shows as darker, not red.' },
    { s: 'built', t: 'English, Spanish and French by voice or text, captions always on, keyboard and screen-reader labels.' },
    { s: 'designed', t: 'Results reported separately by skin type, age band and gender in the pilot, before any release.' } ] },
  { k: 'Feasible', points: [
    { s: 'built', t: 'A working web app today, no install, that also works offline, with the clinic view, the pharmacy counter in English and French, and a shareable passport.' },
    { s: 'built', t: 'A clinic onboards itself: it photographs its own aftercare sheet, confirms the dates the AI read, and hands the patient a QR or a printed card. No integration needed.' },
    { s: 'fact', t: 'The clinics already exist in the division: SkinCeuticals and Skinbetter Science are sold through medical aesthetic practices.' },
    { s: 'estimate', t: 'Free for the person; the clinic pays a small fee per recovery, or the brand bundles it with its professional partnership.' } ] },
  { k: 'Scalable', points: [
    { s: 'fact', t: 'About 20.5 million non-surgical aesthetic procedures were performed in 2024 (ISAPS), chemical peels among the five most common.' },
    { s: 'fact', t: "L'Oréal Dermatological Beauty reaches about 320,000 healthcare professionals a year." },
    { s: 'built', t: 'A new procedure is a new template of clinician dates, not new code: three procedures run in the demo.' } ] },
];

/* Who it is for: what published sources say about these patients, and what REBOUND does about it. */
export const AUDIENCE = [
  { k: 'Mostly women, most of them 35 to 54', v: 'In AmSpa\'s 2022 report women were 88% of medical spa patients, and 35 to 54 was the largest age group (52%).', do: 'Maya is 24 and the plan is the same at any age: dates, not looks.', src: 'https://www.americanmedspa.org/news/the-2022-medical-spa-state-of-the-industry-executive-summary-in-context/' },
  { k: 'People over 66 are the fastest growing', v: 'The American Society of Plastic Surgeons reported 24% more cosmetic procedures in people aged 66 and over in 2025.', do: 'Simple view: three lines and large text, one tap away on Today.', src: 'https://www.americanmedspa.org/?p=21228' },
  { k: 'Men want short routines', v: 'A review of skincare for men describes a preference for streamlined routines and clear, practical language.', do: 'The same Simple view, and a companion that can be told to get straight to the point.', src: 'https://www.thieme-connect.de/products/ejournals/abstract/10.1055/a-2680-4309' },
  { k: 'Most people stop opening health apps', v: 'A review of lifestyle and mental health apps found a median of 70% of users gone within 100 days.', do: 'REBOUND is built to end: about 30 days, with reminders in your own calendar and nothing to install.', src: 'https://www.jmir.org/2024/1/e56897' },
];

export const KPIS = [
  { k: 'Check-ins completed in the first 14 days', target: 'Pilot target: 70% or more' },
  { k: 'Questions answered without a phone call', target: 'Pilot target: 6 in 10' },
  { k: 'Paused products stopped before purchase', target: 'Pilot target: counted per patient, reported weekly' },
  { k: 'Clinic summary sent within 24 hours of a trend change', target: 'Pilot target: 9 in 10' },
  { k: 'Patients who say they understood their dates (four-question check)', target: 'Pilot target: 8 in 10 on the first try' },
];

export const MODEL = [
  { k: 'Who pays', v: 'The clinic, or the brand on its behalf. The person never pays.', s: 'estimate' },
  { k: 'Price', v: 'About $4 per 30-day recovery for the clinic.', s: 'estimate, not validated' },
  { k: 'Why a clinic pays', v: 'Fewer routine calls after day 3, and a short summary when a trend changes. To be measured in the pilot.', s: 'estimate' },
  { k: 'Why L\'Oréal funds it', v: 'It connects the clinic visit to the right product on the right day, inside the division.', s: 'estimate' },
  { k: 'First step', v: 'One clinic, 50 patients, 30 days.', s: 'estimate: pilot design' },
];

const S_LABEL = { built: 'Built', fact: 'Sourced', estimate: 'Estimate', designed: 'Designed' };
const S_TONE = { built: 'go', fact: 'go', estimate: 'wait', designed: 'ask' };

export const RESPONSIBLE = [
  { k: 'Skin tones, Fitzpatrick I to VI', built: true, how: 'Maya is Fitzpatrick V, Jordan II and Samuel VI. For deeper skin the app talks about warmth and tone, not only redness. The clinic list in the demo runs from II to VI.', tab: ['maya', 'today'], cta: "See Maya's words" },
  { k: 'Ages and genders', built: true, how: 'Three demo people: Maya, 24, a woman; Jordan, 34, non-binary; Samuel, 61, a man. The pilot still recruits across ages and genders and reports results for each group before any release.', tab: ['samuel', 'today'], cta: "See Samuel's plan" },
  { k: 'Medical ethics', built: true, how: 'The clinician’s instructions always come first. Plain rules decide anything safety-related. AI reads, listens and words the answer; it can raise an alarm, never lower one. Anything without a rule goes back to the clinic.', tab: ['maya', 'rules'], cta: 'See every rule and its source' },
  { k: 'Human oversight', built: true, how: 'A change in direction, or a ticked warning sign, sends one summary to the clinic. The person and the clinic decide; REBOUND never does.', tab: ['maya', 'clinic'], cta: 'See the clinic view' },
  { k: 'Data privacy', built: true, how: 'Face photos never leave the phone. A photo of an aftercare sheet or a product label is sent once, only to be typed out, and REBOUND does not save it. A shared link carries only the recovery day and what the person chose to share, with no name, ratings or photos, and it expires. Export and delete are designed for the production build.', tab: ['maya', 'passport'], cta: 'See sharing' },
  { k: 'Says it is an AI, with a crisis protocol', built: true, how: 'The companion opens every conversation by saying it is an AI, not a person or a professional, and names that claim a medical role are refused. Words about self-harm or a medical emergency get a fixed reply with a phone number, in English, Spanish or French. A fixed list listens first and an AI listens second; the AI can only raise an alarm, never lower one or write the reply. Built with California’s companion-chatbot law (SB 243) in mind.', tab: ['maya', 'talk'], cta: 'Talk to the companion' },
  { k: 'AI that can be checked', built: true, how: `Every AI sentence passes ${GUARDS.length} safety checks before it is shown. A live exam of ${CASES.length} written cases runs in the app.`, tab: ['maya', 'proof'], cta: 'Run the exam' },
];

export const NVIDIA = [
  { built: true, t: 'Every 3D scene was rendered on an NVIDIA RTX GPU', s: 'The Room, the healing sequence, the skin tile and the product models were built in Blender and rendered with Cycles on an RTX 4090 using OptiX.' },
  { built: false, t: 'Photo comparison on the device', s: 'Your own photos compared only with your own day 0, on the phone, so faces never leave it. Designed to be trained and tested on NVIDIA GPUs.' },
  { built: true, t: 'We stress-tested NVIDIA FLARE before trusting it', s: 'Real FLARE jobs with up to 24 clinics of invented people. Its usual average left the deepest skin behind as clinics joined, so we wrote a FLARE aggregator that counts each skin type by its own people. Not connected to real clinics.' },
  { built: false, t: 'Fairness testing before release', s: 'Results checked separately for each Fitzpatrick type, age band and gender before the photo feature ships.' },
  { built: false, t: 'Serving the language model', s: 'Today the wording model runs on Cloudflare Workers AI (Llama 3.3). For L’Oréal scale it is designed to run on NVIDIA NIM.' },
];

export const ASKS = [
  { t: 'WhatsApp conversation from the clinic QR (designed)', s: 'Built: sending the plan or the helper message through WhatsApp with one tap. Not built: the patient scans a QR at the clinic and the companion continues on WhatsApp, the way Bot MD follows up on Allergan procedures. Same rules and checks; needs the WhatsApp Business API, not built.' },
  { t: 'Procedure-tagged product data', s: 'SkinCeuticals already publishes, per procedure, which products are tested for the recovery period. As data, that would turn REBOUND\'s demo rules into brand-backed ones. Built for one product: Phyto Corrective Gel now carries a brand-tested rule with its public source.' },
  { t: 'One rule source for clinic and shelf', s: 'Our demo rule holds hydrating serums until day 3, while SkinCeuticals positions Hydrating B5 and Phyto Corrective for use right after procedures. A dermatology review should settle such conflicts once, for every clinic.' },
  { t: 'Which products are still sold where', s: 'While choosing products we found items discontinued in one country and sold in another, such as the Vichy clay mask. A shelf check must know the person\'s market.' },
];

export const BRANDS = [
  ['La Roche-Posay', 'Cicaplast Baume B5+ for the Repair nights, Anthelios every morning, Effaclar when actives return.'],
  ['CeraVe', 'Gentle cleanser and ceramide cream from day 0.'],
  ['Vichy', 'Minéral 89 once the first days have passed.'],
  ['SkinCeuticals', 'C E Ferulic and Glycolic 10 come back in Transition, on the clinician’s date.'],
  ['Skinbetter Science', 'AlphaRet is checked at the counter like any other retinoid.'],
];

export default function Brief({ go, up }) {
  const open = ([pid, tab]) => up({ pid, tab });
  return (
    <>
      <button className="back" onClick={() => go('more')}>‹ More</button>
      <section className="card">
        <p className="eyebrow">L'Oréal Brandstorm 2027</p>
        <h2>How REBOUND answers the brief</h2>
        <p className="lede">{BRIEF.mission}</p>
        <p className="sub">{BRIEF.scope}</p>
        <p className="fitline">{BRIEF.fit}</p>
      </section>
      <section className="card">
        <h2>Brandstorm's five criteria</h2>
        <p className="sub">Every project is scored on these, with equal weight. Each line says what it rests on.</p>
        {CRITERIA.map(c => (
          <div className="crit" key={c.k}><h3>{c.k}</h3>
            <ul>{c.points.map((pt, i) => <li key={i}><span className={'tag ' + S_TONE[pt.s]}>{S_LABEL[pt.s]}</span> {pt.t}</li>)}</ul></div>))}
      </section>
      <section className="card">
        <p className="eyebrow">Why it matters to L'Oréal</p>
        <h2>Know what confuses people before they open the product</h2>
        <p>A review comes after someone has bought and used a product. REBOUND hears the question before: "can I use it tonight?" Counted without names, those questions show what people reach for too early and what nobody has explained.</p>
        <button className="cta" onClick={() => up({ pid: 'maya', day: 9, tab: 'brand' })}>See what the brand sees</button>
        <p className="note">Shown with 600 invented recoveries. Real counts are built and need each person's yes.</p>
      </section>
      <section className="card">
        <h2>Who it is for</h2>
        <p className="sub">What published sources say, and what we did about it.</p>
        <div className="list">{AUDIENCE.map(a => (<div className="row brief" key={a.k}><div className="t"><b>{a.k}</b><span>{a.v} <a href={a.src} target="_blank" rel="noreferrer">Source</a></span><span style={{ color: 'var(--ink)' }}>{a.do}</span></div></div>))}</div>
        <button className="cta sec" style={{ marginTop: 10 }} onClick={() => up({ pid: 'samuel', day: 10, simple: true, tab: 'today' })}>See Samuel's Simple view</button>
        <p className="note">US figures, from different years and samples. The gap we could not find data for: how many people misread their aftercare sheet. The pilot measures it.</p>
      </section>
      <section className="card">
        <h2>How we would measure it</h2>
        <div className="list">{KPIS.map(k => (<div className="row brief" key={k.k}><div className="t"><b>{k.k}</b><span>{k.target}</span></div></div>))}</div>
        <h3 style={{ marginTop: 14 }}>The business model</h3>
        <div className="list">{MODEL.map(m => (<div className="row brief" key={m.k}><div className="t"><b>{m.k} <span className="tag wait">{m.s}</span></b><span>{m.v}</span></div></div>))}</div>
        <CostSim />
        <p className="note">Sources: ISAPS Global Survey 2024; L'Oréal Dermatological Beauty division page. Estimates are ours and not validated.</p>
      </section>
      <section className="card">
        <h2>Responsible AI, point by point</h2>
        <p className="sub">The brief asks for these six things. Each row says whether it runs today.</p>
        <div className="list">{RESPONSIBLE.map(r => (
          <div className="row brief" key={r.k}>
            <div className="t"><b>{r.k} <span className={'tag ' + (r.built ? 'go' : 'ask')}>{r.built ? 'Built' : 'Designed'}</span></b>
              <span>{r.how}</span>
              {r.tab && <button className="linkbtn" onClick={() => open(r.tab)}>{r.cta}</button>}</div>
          </div>))}</div>
      </section>
      <section className="card">
        <h2>Where NVIDIA comes in</h2>
        <div className="list">{NVIDIA.map(n => (
          <div className="row brief" key={n.t}><div className="t"><b>{n.t} <span className={'tag ' + (n.built ? 'go' : 'ask')}>{n.built ? 'Built' : 'Designed'}</span></b><span>{n.s}</span></div></div>))}</div>
      </section>
      <section className="card">
        <h2>What the average hides</h2>
        <p className="sub">With NVIDIA FLARE, clinics learn together and no recovery leaves its clinic. We asked what happens to the skin few clinics see. Move the slider.</p>
        <FedSim />
      </section>
      <section className="card">
        <h2>Only L'Oréal Dermatological Beauty</h2>
        <p className="sub">Every product in the app comes from the division's five brands. No efficacy claims: REBOUND only says when a product fits your clinician's dates.</p>
        <div className="list">{BRANDS.map(([b, s]) => (<div className="row brief" key={b}><div className="t"><b>{b}</b><span>{s}</span></div></div>))}</div>
        <button className="cta sec" style={{ marginTop: 10 }} onClick={() => go('shelf')}>Open the shelf</button>
      </section>
      <section className="card">
        <h2>What we learned that L'Oréal can use</h2>
        <div className="list">{ASKS.map(a => (<div className="row brief" key={a.t}><div className="t"><b>{a.t}</b><span>{a.s}</span></div></div>))}</div>
      </section>
      <p className="note">Built: runs in this prototype with demo data. Designed: planned, not built yet.</p>
    </>
  );
}
