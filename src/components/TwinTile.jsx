import React, { useEffect, useRef, useState } from 'react';

/* A small live 3D piece of skin, tinted by today's value on the curve. Image fallback without WebGL or with reduced motion. */
export const tintOf = v => (Number.isFinite(v) ? Math.max(0, Math.min(1, v / 7)) : 0);

export default function TwinTile({ value, day }) {
  const host = useRef(null), sc = useRef(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    let alive = true;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    Promise.all([import('../three/TileScene.js'), import('../three/RoomScene.js')]).then(async ([t, r]) => {
      if (!alive || !r.hasWebGL()) return;
      try { const s = await t.createTile(host.current, { reduced }); if (!alive) return s.dispose(); sc.current = s; s.setTint(value); setLive(true); } catch (e) { /* keep the image */ }
    }).catch(() => {});
    return () => { alive = false; sc.current && sc.current.dispose(); sc.current = null; };
  }, []);
  useEffect(() => { sc.current && sc.current.setTint(value); }, [value]);
  return (
    <div className={'twintile' + (live ? ' live' : '')} ref={host} role="img" aria-label={`3D skin tile, day ${day}: warmer when the curve is higher, calmer as it settles. Demo.`}>
      {!live && <img src="/3d/tile.webp" alt="" aria-hidden="true" style={{ filter: `saturate(${1 + value * 0.6}) hue-rotate(${-value * 8}deg) brightness(${1 + value * 0.08})` }} />}
    </div>
  );
}
