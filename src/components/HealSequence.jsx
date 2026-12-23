import React, { useEffect, useRef, useState } from 'react';

/* Cinematic healing sequence rendered in Blender (blender/skin.py): 48 frames from day 0 to day 28.
   Plays once, then the person drags to scrub through recovery. Reduced motion: shows the healed frame. */
export const FRAMES = 48;
/* Three renders of the same sequence, one per skin tone (blender/skin.py with REBOUND_TONE). */
export const toneOf = fitz => (['I', 'II', 'III'].includes(fitz) ? 'light' : fitz === 'VI' ? 'deep' : 'medium');
export const frameUrl = (i, tone = 'medium') => `/3d/${tone === 'medium' ? 'heal' : 'heal-' + tone}/f${String(i + 1).padStart(4, '0')}.webp`;
export const dayOfFrame = i => Math.round((i / (FRAMES - 1)) * 28);

export default function HealSequence({ tone = 'medium' }) {
  const box = useRef(null), [near, setNear] = useState(false), [first, setFirst] = useState(false);
  /* 48 frames are only fetched when the picture is about to be seen. */
  useEffect(() => { if (typeof IntersectionObserver === 'undefined') { setNear(true); return; } const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { setNear(true); o.disconnect(); } }, { rootMargin: '0px 0px -40px 0px' }); o.observe(box.current); return () => o.disconnect(); }, []);
  const cv = useRef(null), imgs = useRef([]), cur = useRef(0);
  const [i, setI] = useState(0), [ready, setReady] = useState(false);
  const draw = k => {
    const c = cv.current, im = imgs.current[k] || imgs.current[k - 1];
    if (!c || !im || !im.complete || !im.naturalWidth) return false;
    const x = c.getContext('2d'); c.width = im.naturalWidth; c.height = im.naturalHeight; x.drawImage(im, 0, 0); return true;
  };
  const show = k => { const n = Math.max(0, Math.min(FRAMES - 1, Math.round(k))); cur.current = n; if (draw(n)) setI(n); };
  useEffect(() => {
    if (!near || !first) return;
    let alive = true, loaded = 0, raf = 0;
    const net = navigator.connection || {}; // on a slow or metered line the healed frame is enough
    const reduced = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || net.saveData || /2g|3g/.test(net.effectiveType || '');
    // Reduced motion only needs the healed frame. A frame that fails still counts as settled, so playback never stalls.
    const need = reduced ? [FRAMES - 1] : Array.from({ length: FRAMES }, (_, k) => k).filter(k => window.innerWidth > 700 || k % 2 === 0 || k === FRAMES - 1); // a phone gets every other frame: half the data, same motion
    const settle = () => { loaded++; if (loaded === need.length && alive) start(); };
    imgs.current = [];
    for (const k of need) { const im = new Image(); im.decoding = 'async'; im.onload = settle; im.onerror = settle; im.src = frameUrl(k, tone); imgs.current[k] = im; }
    function start() {
      setReady(true);
      if (reduced) { show(FRAMES - 1); return; }
      const t0 = performance.now(), dur = 3600;
      const step = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); show(e * (FRAMES - 1)); if (p < 1 && alive) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [tone, near, first]);
  const drag = useRef(null);
  const onDown = e => { drag.current = { x: e.clientX, i: cur.current, w: e.currentTarget.clientWidth }; e.currentTarget.setPointerCapture(e.pointerId); };
  const onMove = e => { if (drag.current) show(drag.current.i + ((e.clientX - drag.current.x) / drag.current.w) * (FRAMES - 1) * 1.4); };
  const onKey = e => {
    const to = { ArrowRight: cur.current + 2, ArrowUp: cur.current + 2, ArrowLeft: cur.current - 2, ArrowDown: cur.current - 2, Home: 0, End: FRAMES - 1 }[e.key];
    if (to != null) { e.preventDefault(); show(to); }
  };
  const d = dayOfFrame(i);
  return (
    <div ref={box} className="heal" role="slider" aria-label="Skin cross-section healing through recovery. Drag or use the arrow keys." aria-valuemin={0} aria-valuemax={28} aria-valuenow={d} aria-valuetext={`Day ${d} of 28, demo`} tabIndex={0}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onKeyDown={onKey}>
      <img src={frameUrl(0, tone)} alt="" aria-hidden="true" ref={el => { if (el && el.complete) setFirst(true); }} onLoad={() => setFirst(true)} onError={() => setFirst(true)} style={{ opacity: ready ? 0 : 1 }} />
      <canvas ref={cv} aria-hidden="true" />
      <div className="heal-ui"><span className="heal-day">Day {d}</span><i><em style={{ width: (i / (FRAMES - 1)) * 100 + '%' }} /></i><span className="heal-hint">{ready ? 'Drag to move through recovery' : 'Loading…'}</span></div>
    </div>
  );
}
