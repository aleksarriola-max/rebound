import React, { useEffect, useRef, useState } from 'react';
/* The bathroom shelf. Each clip was made for one answer. The clips come down one after another, in the order of the story.
   A late clip never stops the others: its last picture covers for it, and the clip takes over the moment it can play.
   With reduced motion, or if the browser refuses to play, the pictures tell the same thing. */
export const CLIPS = ['sleep', 'no', 'wait', 'tap', 'calm', 'worse', 'wake', 'stamp'];
const src = (c, x) => `/night/${c}.${x}`;
const stillNow = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Scene({ now, at = 'end', alt, children }) {
  const [on, setOn] = useState('sleep'), [got, setGot] = useState(1), [refused, setRefused] = useState(false), [late, setLate] = useState(false), v = useRef({}), cur = useRef(now); cur.current = now;
  const still = refused || stillNow(), more = c => setGot(n => Math.max(n, CLIPS.indexOf(c) + 2));
  /* a slow or broken file must not hold back the rest */
  useEffect(() => { const id = setTimeout(() => setGot(n => Math.min(CLIPS.length, n + 1)), 2500); return () => clearTimeout(id); }, [got]);
  useEffect(() => {
    setLate(false); if (still) return;
    const id = setTimeout(() => setLate(true), 1200), el = v.current[now], go = () => {
      if (cur.current !== now || !el) return;
      try { el.currentTime = 0; } catch (e) { /* not loaded yet */ }
      if (at === 'start') { el.pause(); setOn(now); return; }
      const p = el.play(); if (p) p.catch(e => { if (e.name === 'NotAllowedError') setRefused(true); });
    };
    if (el && el.readyState >= 2) go(); else if (el) { el.preload = 'auto'; el.addEventListener('loadeddata', go, { once: true }); }
    return () => { clearTimeout(id); if (el) el.removeEventListener('loadeddata', go); };
  }, [now, at, still]);
  const cover = still || (late && on !== now);
  return (
    <div className="scene" role="img" aria-label={alt}>
      <img className="on" src={src('sleep', 'webp')} alt="" width="960" height="720" fetchPriority="high" />
      {!still && CLIPS.map((c, i) => (
        <video key={c} ref={e => { v.current[c] = e; }} className={on === c ? 'on' : ''} src={src(c, 'mp4')} muted playsInline loop={c === 'sleep'} preload={i < got || c === now ? 'auto' : 'none'} tabIndex={-1} aria-hidden="true"
          onCanPlayThrough={() => more(c)} onPlaying={() => { if (c === cur.current) setOn(c); }} />))}
      {cover && now !== 'sleep' && <img className="on cover" key={now} src={src(now, 'webp')} alt="" />}
      {children}
    </div>);
}
