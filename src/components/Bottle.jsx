import React from 'react';
/* An original bottle and tag, drawn here. No real pack, logo or brand. */
export default function Bottle({ st = null, near = false }) {
  return (
    <svg className={'bottle' + (near ? ' near' : '')} data-st={st || 'idle'} viewBox="0 0 150 240" role="img" aria-label="A serum bottle with a round REBOUND tag on a cord">
      <defs>
        <linearGradient id="bt-g" x1="0" x2="1"><stop offset="0" stopColor="#5C2F12" /><stop offset=".22" stopColor="#B4692F" /><stop offset=".5" stopColor="#8A4A1E" /><stop offset=".85" stopColor="#6B3614" /><stop offset="1" stopColor="#43200B" /></linearGradient>
        <linearGradient id="bt-c" x1="0" x2="1"><stop offset="0" stopColor="#0B1622" /><stop offset=".3" stopColor="#40566E" /><stop offset="1" stopColor="#0B1622" /></linearGradient>
      </defs>
      <ellipse cx="75" cy="228" rx="52" ry="7" fill="#000" opacity=".35" />
      <path d="M63 8q12-9 24 0l2 28H61z" fill="#1C2C3D" /><rect x="54" y="34" width="42" height="28" rx="4" fill="url(#bt-c)" />
      <path d="M58 62h34v9q28 6 28 31v106q0 16-16 16H46q-16 0-16-16V102q0-25 28-31z" fill="url(#bt-g)" />
      <path d="M40 104q0-17 13-22v128q-13 0-13-12z" fill="#fff" opacity=".16" />
      <rect x="44" y="122" width="62" height="78" rx="3" fill="#F3EDE4" /><path d="M54 178h42M54 185h30" stroke="#8D7F6E" strokeWidth="2" /><text x="75" y="145" textAnchor="middle" fontSize="12" fontWeight="700" fill="#33271B">retinoid</text><text x="75" y="160" textAnchor="middle" fontSize="12" fill="#33271B">night gel</text>
      <path d="M90 66q22 4 26 26" fill="none" stroke="#E6D9C6" strokeWidth="2" />
      <g className="bt-tag"><circle cx="118" cy="110" r="21" fill="#0E1B2B" stroke="#E6D9C6" strokeWidth="2" /><circle className="bt-ring" cx="118" cy="110" r="14" fill="none" strokeWidth="4" /><circle className="bt-wave" cx="118" cy="110" r="21" fill="none" strokeWidth="2" /></g>
    </svg>
  );
}
