import React from 'react';
/* eval/photo-tones.mjs, change of 0.10, 100 drawn pairs per tone. */
export const TONE_TEST = [['I', 100, 100], ['II', 100, 100], ['III', 100, 100], ['IV', 99, 100], ['V', 30, 100], ['VI', 0, 100]];
const AVG = Math.round(TONE_TEST.reduce((s, r) => s + r[1], 0) / TONE_TEST.length);
/* What it cannot do, by skin tone, never as one average. */
export default function Limits() {
  return (
    <section className="card limits" aria-labelledby="lim-h">
      <h2 id="lim-h">What it cannot do, and where it failed</h2>
      <ul><li><b>It does not look at your skin and tell you what you have.</b> There is no skin score and no skin age.</li>
        <li><b>Photos are optional and stay on your phone.</b> They are not uploaded, no AI reads them, and you can delete your guide photo.</li>
        <li><b>Nobody outside our team has tested it, and no dermatologist has reviewed it yet.</b></li></ul>
      <h3>Our photo check failed on deeper skin</h3>
      <p>Same small change, drawn on six skin tones. Our first version looked fine on average: {AVG}%. On the deepest tone it saw nothing.</p>
      <table><caption className="sr">Share of small changes seen, by skin tone</caption><thead><tr><th scope="col">Fitzpatrick</th>{TONE_TEST.map(r => <th scope="col" key={r[0]}>{r[0]}</th>)}</tr></thead>
        <tbody><tr><th scope="row">Before</th>{TONE_TEST.map(r => <td key={r[0]} className={r[1] < 80 ? 'bad' : ''}>{r[1]}%</td>)}</tr><tr><th scope="row">Now</th>{TONE_TEST.map(r => <td key={r[0]}>{r[2]}%</td>)}</tr></tbody></table>
      <p className="note">Drawn patches, not people, and our fix suits the way they were drawn. An even smaller change is still missed on every tone. On real skin we do not know yet, so your own rating always counts more than the photo.</p>
      <h3>Our word list missed it too</h3>
      <p>In 60 invented cases, 7 people with types V and VI wrote about a warning sign. Our first list sent 0 of 7 to the clinic, because it looked for "red" and not for grey, purple or new dark marks. Now it sends 7 of 7. The price: it also sends more people whose skin was fine.</p>
      <p className="note">Written cases, not patients. We changed the list after seeing them, so 7 of 7 is a repair, not a score.</p>
      <p className="note">Why we looked: published tests found skin AI doing worse on dark skin (<a href="https://pubmed.ncbi.nlm.nih.gov/35960806/" target="_blank" rel="noreferrer">Science Advances, 2022</a>), and redness can be hard to see on types IV to VI (<a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12626340/" target="_blank" rel="noreferrer">review</a>). That is why deeper skin is asked about warmth, not only redness.</p>
    </section>);
}
