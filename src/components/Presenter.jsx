import React, { useEffect, useState } from 'react';

/* REBOUND's guide: an original illustrated character (a calm droplet with the recovery ring as a halo),
   captioned always, speaking with the browser's own voice when allowed. No paid avatar, nothing uploaded. */
export default function Presenter({ text, speak = false, mood = 'calm', lang = 'en' }) {
  const [talking, setTalking] = useState(false);
  useEffect(() => {
    if (!speak || typeof window === 'undefined' || !window.speechSynthesis || !text) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = { es: 'es-MX', fr: 'fr-FR' }[lang] || 'en-US'; u.rate = 0.98;
    u.onstart = () => setTalking(true); u.onend = () => setTalking(false); u.onerror = () => setTalking(false);
    window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    return () => { window.speechSynthesis.cancel(); setTalking(false); };
  }, [text, speak, lang]);
  return (
    <div className={'presenter' + (talking ? ' talking' : '')} data-mood={mood}>
      <svg viewBox="0 0 120 120" role="img" aria-label={`REBOUND guide${mood === 'again' ? ', explaining again' : ''}`}>
        <circle cx="60" cy="60" r="54" fill="none" stroke="var(--track)" strokeWidth="6" />
        <path className="pz-ring" d="M60 6a54 54 0 0 1 46.8 81" fill="none" stroke="var(--phase-c, var(--me))" strokeWidth="6" strokeLinecap="round" />
        <g className="pz-body">
          <path d="M60 24c14 18 26 30 26 46a26 26 0 0 1-52 0c0-16 12-28 26-46z" fill="var(--tint)" stroke="var(--me)" strokeWidth="2.5" />
          <circle cx="51" cy="68" r="3.2" fill="var(--ink)" /><circle cx="69" cy="68" r="3.2" fill="var(--ink)" />
          <path className="pz-brow" d={mood === 'again' ? 'M46 60l9 2M74 60l-9 2' : 'M46 61h9M65 61h9'} stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" opacity=".55" />
          <ellipse className="pz-mouth" cx="60" cy="81" rx="7" ry={talking ? 4 : 1.6} fill="var(--ink)" />
          <circle cx="45" cy="76" r="3.5" fill="var(--repair)" opacity=".18" /><circle cx="75" cy="76" r="3.5" fill="var(--repair)" opacity=".18" />
        </g>
      </svg>
      <p className="pz-cap" aria-live="polite">{text}</p>
    </div>
  );
}
