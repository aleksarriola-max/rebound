import React, { useState } from 'react';
/* Our price is an estimate; the software prices are published list prices, collected by a competitor's comparison page. */
export const costOf = n => n * 4;
export default function CostSim() {
  const [n, setN] = useState(60);
  return (
    <div className="fold-in">
      <h3 style={{ marginTop: 14 }}>What a clinic would pay</h3>
      <label className="sl"><span>Recoveries a month</span><input type="range" min="5" max="250" step="5" value={n} aria-label="Recoveries a month" onChange={e => setN(+e.target.value)} /><output>{n}</output></label>
      <p className="big"><b>${costOf(n)}</b> a month at our estimated $4 per recovery.</p>
      <p className="note">For scale: clinic management software lists from $104 (Pabau Solo) to $199 (Boulevard Aesthetics Essentials) a month per location, and from $15 per user (Aesthetic Record), <a href="https://www.carepatron.com/comparison/pabau-alternatives" target="_blank" rel="noreferrer">December 2026 list prices</a>. REBOUND would sit beside that software, not replace it. Above about {Math.ceil(199 / 4)} recoveries a month our price passes that range, so a monthly cap per clinic is something the pilot has to test.</p>
    </div>
  );
}
