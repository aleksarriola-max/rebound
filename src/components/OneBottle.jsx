import React, { useEffect, useState } from 'react';
import Bottle from './Bottle.jsx';
import { QR } from '../views/Tools.jsx';
import { tapOf, tapUrl, TAP_PEOPLE, TAP_DAY } from '../tap.js';
import { logEvent } from '../tester.js';

/* The one picture to remember: one bottle, three people, three answers. Every answer comes from that person's demo plan. */
export default function OneBottle({ plans, initial = null, onTry, onPush }) {
  const [who, setWho] = useState(initial), [seen, setSeen] = useState(initial ? [initial] : []), [near, setNear] = useState(false);
  const c = who && plans[who], t = c && tapOf(c, 'ret', TAP_DAY);
  useEffect(() => { if (!near) return; const id = setTimeout(() => setNear(false), 700); return () => clearTimeout(id); }, [near, who]);
  const tap = p => { setWho(p); setNear(true); setSeen(x => (x.includes(p) ? x : [...x, p])); logEvent('bottle', p); };
  return (
    <section className="onebottle" aria-labelledby="ob-h">
      <h2 id="ob-h">Same bottle. Three people.</h2>
      <p>All three had a procedure {TAP_DAY} days ago. Who can open it tonight? <b>Pick a phone.</b> <em>Invented people</em></p>
      <div className="ob-stage">
        <Bottle st={t && t.st} near={near} />
        <div className="ob-phone" data-st={t ? t.st : 'idle'} aria-live="polite" key={who || 'none'}>
          {t ? <><small>{c.P.name}</small><b>{t.st === 'go' ? 'Yes' : 'Not yet'}</b><span>{t.st === 'go' ? 'Your date is here' : `${t.left} more nights`}</span><i>{t.by === 'clinic' ? "Your clinic's date" : 'Demo rule'}: day {t.from}</i></> : <><small>Phone</small><b>?</b><span>Hold it to the tag</span></>}
        </div>
      </div>
      <div className="ob-who" role="group" aria-label="Whose phone taps the bottle">
        {TAP_PEOPLE.map(p => <button key={p} aria-pressed={who === p} onClick={() => tap(p)}><b>{plans[p].P.name}</b><span>{plans[p].P.proc}</span></button>)}
      </div>
      {seen.length === TAP_PEOPLE.length && <><p className="ob-end">The bottle never changed. The person did.</p>{onPush && <button className="cta ob-push" onClick={onPush}>Now be Maya. Try to talk it into a yes</button>}</>}
      <details><summary>Try it with your own phone</summary>
        <div className="ob-qr"><QR text={tapUrl('ret')} /><p>Scan this. It is the same address a tag on a real bottle would hold. Nothing to install.</p></div>
        <button className="cta sec" onClick={onTry}>Open it here</button>
      </details>
    </section>
  );
}
