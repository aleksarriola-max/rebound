import React from 'react';
import { GUARDS } from '../guards.js';
import { CASES } from '../../eval/cases.js';

/* How REBOUND answers the L'Oréal Brandstorm 2027 brief, item by item, with a live link for each claim.
   "Built" means it runs in this prototype. "Designed" means it is planned and not built. */
export const BRIEF = {
  mission: 'Pioneer AI-powered skin health and beauty: bring AI, medical science and human impact together.',
  scope: "L'Oréal Dermatological Beauty: skincare, scalp care, supplements and products that complement aesthetic procedures.",
  fit: 'REBOUND covers the 30 days after an aesthetic procedure, the stage where those products are used and nobody guides the person day by day.',
};

export const RESPONSIBLE = [
  { k: 'Skin tones, Fitzpatrick I to VI', built: true, how: 'Maya is Fitzpatrick V, Jordan II and Samuel VI. For deeper skin the app talks about warmth and tone, not only redness. The clinic list in the demo runs from II to VI.', tab: ['maya', 'today'], cta: "See Maya's words" },
  { k: 'Ages and genders', built: true, how: 'Three demo people: Maya, 24, a woman; Jordan, 34, non-binary; Samuel, 61, a man. The pilot still recruits across ages and genders and reports results for each group before any release.', tab: ['samuel', 'today'], cta: "See Samuel's plan" },
  { k: 'Medical ethics', built: true, how: 'The clinician’s instructions always come first. Plain rules decide anything safety-related. The AI only puts the decision into words. Anything without a rule goes back to the clinic.', tab: ['maya', 'rules'], cta: 'See every rule and its source' },
  { k: 'Human oversight', built: true, how: 'A change in direction, or a ticked warning sign, sends one summary to the clinic. The person and the clinic decide; REBOUND never does.', tab: ['maya', 'clinic'], cta: 'See the clinic view' },
  { k: 'Data privacy', built: true, how: 'Photos never leave the phone. A shared link carries only the recovery day and what the person chose to share, with no name, ratings or photos, and it expires. Export and delete are designed for the production build.', tab: ['maya', 'passport'], cta: 'See sharing' },
  { k: 'AI that can be checked', built: true, how: `Every AI sentence passes ${GUARDS.length} safety checks before it is shown. A live exam of ${CASES.length} written cases runs in the app.`, tab: ['maya', 'proof'], cta: 'Run the exam' },
];

export const NVIDIA = [
  { built: true, t: 'Every 3D scene was rendered on an NVIDIA RTX GPU', s: 'The Room, the healing sequence, the skin tile and the product models were built in Blender and rendered with Cycles on an RTX 4090 using OptiX.' },
  { built: false, t: 'Photo comparison on the device', s: 'Your own photos compared only with your own day 0, on the phone, so faces never leave it. Designed to be trained and tested on NVIDIA GPUs.' },
  { built: false, t: 'Fairness testing before release', s: 'Results checked separately for each Fitzpatrick type, age band and gender before the photo feature ships.' },
  { built: false, t: 'Serving the language model', s: 'Today the wording model runs on Cloudflare Workers AI (Llama 3.3). For L’Oréal scale it is designed to run on NVIDIA NIM.' },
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
        <h2>Only L'Oréal Dermatological Beauty</h2>
        <p className="sub">Every product in the app comes from the division's five brands. No efficacy claims: REBOUND only says when a product fits your clinician's dates.</p>
        <div className="list">{BRANDS.map(([b, s]) => (<div className="row brief" key={b}><div className="t"><b>{b}</b><span>{s}</span></div></div>))}</div>
        <button className="cta sec" style={{ marginTop: 10 }} onClick={() => go('shelf')}>Open the shelf</button>
      </section>
      <p className="note">Built: runs in this prototype with demo data. Designed: planned, not built yet.</p>
    </>
  );
}
