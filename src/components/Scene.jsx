import React, { useEffect, useRef, useState } from 'react';
/* The bathroom shelf. Each clip was made for one answer; without motion, or if a phone will not play it, its last picture tells the same thing. */
export const CLIPS = ['sleep', 'no', 'wait', 'tap', 'calm', 'worse', 'wake'];
const src = (c, x) => `/night/${c}.${x}`;
const stillNow = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Scene({ now, at = 'end', alt, onEnd, children, onPointer }) {
  const [on, setOn] = useState('sleep'), [ready, setReady] = useState(false), [stuck, setStuck] = useState(false), v = useRef({}), end = useRef(onEnd); end.current = onEnd;
  const still = stuck || stillNow();
  useEffect(() => { const id = setTimeout(() => setReady(true), 600); return () => clearTimeout(id); }, []);
  useEffect(() => {
    if (still) { setOn(now); const id = setTimeout(() => end.current && end.current(now), 900); return () => clearTimeout(id); }
    const el = v.current[now]; if (!el) return;
    if (at === 'start') { el.pause(); try { el.currentTime = 0; } catch (e) { /* not loaded yet */ } setOn(now); return; }
    try { el.currentTime = 0; } catch (e) { /* not loaded yet */ }
    const p = el.play(); if (p) p.catch(e => { if (e.name !== 'AbortError') setStuck(true); });
    const late = setTimeout(() => { if (el.readyState < 2) setStuck(true); }, 6000);
    return () => clearTimeout(late);
  }, [now, at, ready, still]);
  return (
    <div className="scene" role="img" aria-label={alt}>
      <img className="on" src={src('sleep', 'webp')} alt="" width="960" height="720" fetchPriority="high" />
      {still && now !== 'sleep' && <img className="on" key={now} src={src(now, 'webp')} alt="" />}
      {!still && CLIPS.map(c => (c === 'sleep' || ready) && (
        <video key={c} ref={e => { v.current[c] = e; }} className={on === c ? 'on' : ''} src={src(c, 'mp4')} muted playsInline autoPlay={c === 'sleep'} loop={c === 'sleep'} preload="auto" tabIndex={-1} aria-hidden="true"
          onPlaying={() => c === now && setOn(c)} onEnded={() => c === now && end.current && end.current(c)} onError={() => setStuck(true)} />))}
      {children}
    </div>);
}
