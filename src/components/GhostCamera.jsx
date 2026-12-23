import React, { useEffect, useRef, useState } from 'react';
import { frameTo } from '../ghost.js';

/* Live camera with the first photo as a faint overlay, so angle and distance match. Frames stay in this page. */
export default function GhostCamera({ ghost, onShot, onClose, onBlocked }) {
  const vid = useRef(null), stream = useRef(null), [ready, setReady] = useState(false), [op, setOp] = useState(40), [face, setFace] = useState('user');
  useEffect(() => {
    let alive = true; setReady(false);
    const stop = () => { stream.current && stream.current.getTracks().forEach(t => t.stop()); stream.current = null; };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { onBlocked(); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: face, width: { ideal: 1280 } }, audio: false }).then(s => {
      if (!alive) { s.getTracks().forEach(t => t.stop()); return; }
      stream.current = s; vid.current.srcObject = s; return vid.current.play();
    }).catch(() => alive && onBlocked());
    return () => { alive = false; stop(); };
  }, [face]);
  const shoot = () => { const v = vid.current; if (v && v.videoWidth) onShot(frameTo(v, v.videoWidth, v.videoHeight, 720, 0.85)); };
  return (
    <div className="gcam">
      <div className={'gcam-frame' + (face === 'user' ? ' mirror' : '')}>
        <video ref={vid} playsInline muted onLoadedData={() => setReady(true)} aria-label="Live camera" />
        {ghost && <img src={ghost.url} alt="" style={{ opacity: op / 100 }} />}
        <i className="ph-box" aria-hidden="true" />
      </div>
      {ghost ? <label className="sl"><span>First photo</span><input type="range" min="0" max="80" value={op} aria-label="How strongly the first photo shows" onChange={e => setOp(+e.target.value)} /><output>{op}%</output></label>
        : <p className="note">This is your first one. Keep it as a guide afterwards and the next photos will line up with it.</p>}
      <div className="btns"><button className="cta" disabled={!ready} onClick={shoot}>{ready ? 'Take the photo' : 'Opening camera…'}</button><button className="cta sec" onClick={() => setFace(f => f === 'user' ? 'environment' : 'user')}>Switch camera</button><button className="cta sec" onClick={onClose}>Close</button></div>
    </div>
  );
}
