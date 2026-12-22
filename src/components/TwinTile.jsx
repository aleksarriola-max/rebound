import React, { useEffect, useRef, useState } from 'react';
import { hasWebGL } from '../three/webgl.js';
import { FRAMES, frameUrl, toneOf } from './HealSequence.jsx';

/* A small live 3D piece of skin, tinted by today's value on the curve. Live on wide screens only; image fallback on phones, without WebGL or with reduced motion. */
export const tintOf = v => (Number.isFinite(v) ? Math.max(0, Math.min(1, v / 7)) : 0);

export default function TwinTile({ value, day, fitz = '' }) {
  const host = useRef(null), sc = useRef(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    let alive = true;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wide = window.matchMedia && window.matchMedia('(min-width: 1000px)').matches;
    if (reduced || !wide || !hasWebGL()) return; // phones keep the light image
    import('../three/TileScene.js').then(async t => {
      if (!alive) return;
      try { const s = await t.createTile(host.current, { reduced, tone: toneOf(fitz) }); if (!alive) return s.dispose(); sc.current = s; s.setTint(value); setLive(true); } catch (e) { /* keep the image */ }
    }).catch(() => {});
    return () => { alive = false; sc.current && sc.current.dispose(); sc.current = null; };
  }, []);
  useEffect(() => { sc.current && sc.current.setTint(value); }, [value]);
  return (
    <div className={'twintile' + (live ? ' live' : '')} ref={host} role="img" aria-label={`3D skin tile, day ${day}: warmer when the curve is higher, calmer as it settles. Demo.`}>
      {!live && <img src={frameUrl(Math.round((1 - Math.max(0, Math.min(1, value || 0))) * (FRAMES - 1)), toneOf(fitz))} alt="" aria-hidden="true" />}
    </div>
  );
}
