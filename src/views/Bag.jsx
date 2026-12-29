/* The digital bag: everything someone puts on their face, in one place a clinic can read at once. */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { KINDS, addItem, using, queued, usesOf, status, gap, pageDay, blank } from '../pass.js';
import { readCode, readFile } from '../scan.js';
import { STORE, SETS, ean, byEan, find, search, next, complete, stepsOf, facts, byId } from '../store.js';
import { kindOf } from '../passSay.js';
import { PT } from '../passText.js';
import { langNow } from '../storyText.js';
import { shrink } from '../paper.js';
import { play } from '../chime.js';
import { QR } from './Tools.jsx';
import { Face, Sheet, Top, loadPass, savePass, origin } from './Pass.jsx';

/* Two layers of clay with the products standing between them. */
export function BagScene({ p, day, onPick, label }) {
  const l = [...using(p), ...queued(p)], back = l.length > 6 ? l.slice(6, 13) : [], front = l.slice(0, 6);
  const row = (a, cls) => a.map((i, n) => { const zz = !i.since || status(p, i.kind, day).st !== 'ok', x = a.length === 1 ? 50 : 17 + n * (66 / (a.length - 1)); return <button key={i.id} className={'bg-it ' + cls} aria-label={i.name} disabled={!onPick} onClick={() => { play('pop'); onPick(i.id); }} style={{ left: x + '%', animationDelay: `${.15 + n * .09}s` }}><Face kind={i.kind} zz={zz} size={170} /></button>; });
  return (<div className="bg" role="group" aria-label={label}><img src="/bag/bag-back.webp" alt="" width="840" height="480" />{row(back, 'b')}{row(front, 'f')}<img className="bg-front" src="/bag/bag-front.webp" alt="" width="840" height="480" />{l.length > 13 && <em>+{l.length - 13}</em>}</div>);
}
/* A, B, C, D: what is covered and what is not. */
export const Steps = ({ p, t }) => (<ol className="bg-steps">{stepsOf(p).map((s, n) => <li key={s.id} className={s.have.length ? 'on' : ''}><b>{s.have.length ? '✓' : 'ABCD'[n]}</b><span>{t.bag.steps[s.id]}{s.id === 'serum' && !s.have.length && <small>{t.bag.opt}</small>}</span></li>)}</ol>);

/* Fill it at once: one photo of everything, or press what you have. */
/* A barcode, live or from a picture, or its numbers typed. Our list first; then an open public database. */
function Scan({ t, onFound }) {
  const S = t.scan, [on, setOn] = useState(false), [st, setSt] = useState(''), [num, setNum] = useState(''), vid = useRef(null), alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const look = async raw => { const code = ean(raw); if (!code) { play('no'); setSt('bad'); return; } const k = byEan(code); if (k) { setSt(''); setNum(''); onFound({ ...k, key: k.id }); return; }
    setSt('busy'); play('read'); try { const r = await fetch('/api/barcode?code=' + code), j = r.ok ? await r.json() : null; if (!alive.current) return; if (!j) { play('no'); setSt('no'); return; } const full = j.name.toLowerCase().includes((j.brand || '~').toLowerCase()) ? j.name : `${j.brand} ${j.name}`.trim(), m = find(full); setNum(''); setSt('open'); onFound(m ? { ...m, key: m.id } : { name: full.slice(0, 48), kind: kindOf(full), key: 'e' + code, brand: '' }); } catch (e) { if (alive.current) setSt('no'); } };
  useEffect(() => { if (!on) return undefined; let stop = false, stream = null; (async () => { try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); if (stop) { stream.getTracks().forEach(x => x.stop()); return; } const v = vid.current; v.srcObject = stream; await v.play(); while (!stop) { const c = v.videoWidth ? await readCode(v, v.videoWidth, v.videoHeight) : null; if (stop) return; if (c && ean(c)) { setOn(false); look(c); return; } await new Promise(z => setTimeout(z, 220)); } } catch (e) { if (!stop) { setOn(false); setSt('nocam'); } } })(); return () => { stop = true; if (stream) stream.getTracks().forEach(x => x.stop()); }; }, [on]);
  return (<div className="bg-scan">{on ? <><div className="bg-cam"><video ref={vid} playsInline muted /><i aria-hidden="true" /></div><p className="ps-small">{S.live}</p><button className="st-ghost" onClick={() => setOn(false)}>{S.stop}</button></> : <button className="st-ghost" onClick={() => { setSt(''); navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? setOn(true) : setSt('nocam'); }}>{S.b}</button>}
    <details><summary>{S.type}</summary><form onSubmit={e => { e.preventDefault(); look(num); }}><div className="ps-row"><input aria-label={S.type} inputMode="numeric" value={num} maxLength={18} onChange={e => setNum(e.target.value)} placeholder="3337875694469" /><button className="ps-go" disabled={num.replace(/\D/g, '').length < 8 || st === 'busy'}>{S.go}</button></div></form><label className="st-ghost ps-photo">{S.shot}<input type="file" accept="image/*" capture="environment" onChange={async e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; setSt('busy'); let c = null; try { c = await readFile(f); } catch (x) { /* not a picture */ } if (alive.current) (c ? look(c) : setSt('bad')); }} /></label></details>
    <p className={st === 'open' || st === 'busy' ? 'ps-small' : 'ps-err'} aria-live="polite">{st === 'busy' ? S.busy : st === 'open' ? S.credit : st ? S[st] : ''}</p></div>);
}
/* The parcel of a demo order. */
export const BoxScene = ({ items }) => (<div className="bg" aria-hidden="true"><img src="/bag/box-back.webp" alt="" width="840" height="480" />{items.slice(0, 5).map((x, n) => <span key={x.id} className="bg-it f" style={{ left: (items.length === 1 ? 50 : 22 + n * (56 / (Math.min(5, items.length) - 1))) + '%', animationDelay: `${.25 + n * .16}s` }}><Face kind={x.kind} size={170} /></span>)}<img className="bg-front" src="/bag/box-front.webp" alt="" width="840" height="480" /></div>);
/* From "add" to "it's on its way", with no card and no charge. Buying for real happens on the brand's own site. */
export function Order({ ids, t, onRemove, onPay, onClose }) {
  const O = t.order, [st, setSt] = useState(''), [paid, setPaid] = useState([]), l = (st ? paid : ids).map(byId).filter(Boolean), sum = l.reduce((a, x) => a + (x.price || 0), 0); const tm = useRef(null); useEffect(() => () => clearTimeout(tm.current), []);
  const pay = () => { setPaid(ids); setSt('wait'); play('thud'); tm.current = setTimeout(() => { setSt('ok'); play('wake'); }, 1700); onPay(ids); };
  if (st) return (<Sheet onClose={onClose} label={O.h}><BoxScene items={l} /><div aria-live="polite" className="bg-okay"><h2>{st === 'wait' ? O.wait : O.ok}</h2>{st === 'ok' && <p>{O.okS}</p>}</div><button className="big" disabled={st === 'wait'} onClick={onClose}>{O.see}</button></Sheet>);
  return (<Sheet onClose={onClose} label={O.h}><h2>{O.h}</h2>{l.length === 0 && <p className="ps-sub">{O.empty}</p>}<ul className="bg-order">{l.map(x => <li key={x.id}><Face kind={x.kind} size={64} /><div><b>{x.name}</b><span>{x.brand} · {x.line}</span><a href={x.url} target="_blank" rel="noopener noreferrer">{O.real(x.brand)}</a></div><div><strong>{x.price ? O.price(x.price) : O.np}</strong><button className="st-link" aria-label={`${O.off} ${x.name}`} onClick={() => { play('tick'); onRemove(x.id); }}>{O.off}</button></div></li>)}</ul>
    {sum > 0 && <><p className="bg-sum"><span>{O.sub}</span><strong>{O.price(sum)}</strong></p><p className="ps-small">{O.seen}</p></>}<p className="bg-demo">{O.demo}</p><button className="big" disabled={!l.length} onClick={pay}>{O.pay}</button></Sheet>);
}
export function FillBag({ p, day, t, lang, onSave, onWrite, onClose }) {
  const B = t.bag, [on, setOn] = useState({}), [q, setQ] = useState(''), [st, setSt] = useState(''), [seen, setSeen] = useState([]), [all, setAll] = useState({}), [had, setHad] = useState(true), alive = useRef(true), have = useMemo(() => new Set(p.items.filter(i => !i.end).map(i => (find(i.name) || {}).id).filter(Boolean)), [p]);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const post = async (u, b, ms) => { const c = new AbortController(), tm = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b), signal: c.signal }); if (!r.ok) throw 0; return await r.json(); } finally { clearTimeout(tm); } };
  const photo = async f => { if (!f) return; setSt('busy'); play('read'); try {
    const { text, sure = 99 } = await post('/api/sheet', { image: await shrink(f, 1280), kind: 'shelf' }, 25000); let l = null; try { l = (await post('/api/pass', { mode: 'shelf', text: text.slice(0, 4000) }, 15000)).result.items; } catch (e) { l = text.split('\n').map(x => ({ name: x.trim().slice(0, 48), kind: 'other' })).filter(x => x.name.length > 3).slice(0, 12); }
    if (!alive.current) return; const doubt = text.split('\n').slice(sure).map(x => x.slice(0, 40)), got = l.map((x, n) => { const k = find(x.name); const ask = doubt.some(q => x.name.startsWith(q) || q.startsWith(x.name.slice(0, 40))); return k ? { ...k, key: k.id, ask } : { ask, name: x.name, kind: kindOf(x.name, x.kind), key: 'x' + n + x.name, brand: '' }; }).filter((x, n, a) => !have.has(x.id) && a.findIndex(y => y.key === x.key) === n);
    if (!got.length) { setSt('err'); return; } setSeen(l => [...l, ...got.filter(x => !l.some(y => y.key === x.key))]); setOn(o => ({ ...o, ...Object.fromEntries(got.filter(x => !x.ask).map(x => [x.key, x])) })); setSt('got'); play('wake'); } catch (e) { if (alive.current) setSt('err'); } };
  const flip = (k, x) => { play(on[k] ? 'tick' : 'pop'); setOn(o => { const n = { ...o }; if (n[k]) delete n[k]; else n[k] = x; return n; }); };
  const Row = ({ x, k }) => <button className="bg-row" aria-pressed={!!on[k]} disabled={have.has(x.id)} onClick={() => flip(k, x)}><Face kind={x.kind} size={50} /><span>{x.ask && !on[k] && <em>{B.sure}</em>}<b>{x.name}</b>{x.brand ? `${x.brand} · ${x.line}` : KINDS[x.kind][lang]}</span><i aria-hidden="true">{on[k] || have.has(x.id) ? '✓' : '+'}</i></button>;
  const rest = (q.trim() ? search(q) : STORE).filter(x => !seen.some(s => s.key === x.id)), brands = [...new Set(rest.map(x => x.brand))], l = Object.values(on);
  return (<Sheet onClose={onClose} label={B.fillH} wide><h2>{B.fillH}</h2><label className="big ps-photo">{st === 'busy' ? B.busy : B.photo}<input type="file" accept="image/*" capture="environment" disabled={st === 'busy'} onChange={e => { photo(e.target.files && e.target.files[0]); e.target.value = ''; }} /></label>
    <div aria-live="polite" className="bg-found">{st === 'err' && <><p className="ps-err" role="alert">{B.err}</p></>}{seen.length > 0 && st !== 'busy' && st !== 'err' && <><h3>{B.got(seen.length)}</h3>{st === 'got' && <p className="ps-small">{t.a.rd}</p>}{seen.map(x => <Row key={x.key} x={x} k={x.key} />)}</>}</div>
    <Scan t={t} onFound={x => { play('wake'); if (have.has(x.id)) return; setSeen(l => (l.some(y => y.key === x.key) ? l : [...l, x])); setOn(o => ({ ...o, [x.key]: x })); setSt('code'); }} />
    <label htmlFor="bg-q" className="ps-small">{B.or}</label><input id="bg-q" value={q} maxLength={40} placeholder={B.find} autoComplete="off" onChange={e => setQ(e.target.value)} />
    <div className="bg-shop">{brands.map(b => <section key={b}><h3>{b}</h3>{(q.trim() || all[b] ? rest.filter(x => x.brand === b) : rest.filter(x => x.brand === b && (on[x.id] || STORE.filter(y => y.brand === b).indexOf(x) < 5))).map(x => <Row key={x.id} x={x} k={x.id} />)}{!q.trim() && !all[b] && <button className="st-link" onClick={() => setAll(a => ({ ...a, [b]: 1 }))}>{t.scan.more(STORE.filter(x => x.brand === b).length, b)}</button>}</section>)}{!rest.length && <p className="ps-sub">{B.none}</p>}</div>
    <button className="st-ghost" onClick={() => onWrite(q)}>{B.write}</button><p className="ps-small">{B.demoList}</p>
    <div className="bg-put"><label className="ps-check"><input type="checkbox" checked={had} onChange={e => setHad(e.target.checked)} />{B.had}</label><button className="big" disabled={!l.length} onClick={() => onSave(l.map(x => ({ name: x.name, kind: x.kind, had })))}>{B.put(l.length)}</button></div></Sheet>);
}

/* "You have A and B. This would be C." Counts what the person did, shows why, and accepts a no. */
export function Nudge({ p, day, t, onOwn, onNo, onOrder }) {
  const N = t.nudge, n = next(p, day), [at, setAt] = useState(null); if (!n) return complete(p) && !facts(p, day).rough ? <section className="bg-nudge full"><img src="/night/face-awake.webp" alt="" width="56" height="56" /><div><h2>{N.full}</h2><p>{N.fullS}</p></div></section> : null;
  const all = [n.pick, ...n.others], o = all.find(a => a.x.id === at) || n.pick, x = o.x, names = n.own.slice(0, 2).map(i => i.name).join(N.and), days = Math.min(...n.own.map(i => gap(i.since, day))), mate = o.set && using(p).map(i => find(i.name)).find(m => m && o.set.items.includes(m.id));
  return (<section className="bg-nudge"><img src="/night/face-awake.webp" alt="" width="56" height="56" /><div><p>{days >= 3 ? N.say(days, names, facts(p, day)) : N.have(names)}</p><h2>{N.miss[n.step]}</h2></div>
    <div className="bg-pick" key={x.id}><Face kind={x.kind} size={104} /><div><b>{x.name}</b><small>{x.brand} · {x.line}{x.price ? ` · ${t.order.price(x.price)}` : ''}</small><p>{mate ? N.set(x.brand, mate.name) : o.same ? N.same(x.brand) : N.other}{mate && <> <a href={o.set.url} target="_blank" rel="noopener noreferrer">{N.src}</a></>}</p></div></div>
    <button className="big" onClick={() => { play('stamp'); onOrder(x.id); }}>{(p.cart || []).includes(x.id) ? t.order.inn : t.order.add}</button><a className="st-ghost" href={x.url} target="_blank" rel="noopener noreferrer">{N.buy(x.brand)}</a>
    <p className="st-q">{N.or}</p><div className="bg-alt">{all.filter(a => a !== o).map(a => <button key={a.x.id} onClick={() => { play('pop'); setAt(a.x.id); }}><Face kind={a.x.kind} size={40} /><span><b>{a.x.name}</b>{a.x.brand}</span></button>)}</div>
    <div className="ps-two"><button className="st-ghost" onClick={() => { play('wake'); onOwn(x); }}>{N.own}</button><button className="st-ghost" onClick={() => { play('tick'); onNo(x.kind); }}>{N.no}</button></div><p className="ps-small">{N.ad}</p></section>);
}

/* The product's own small passport: what a code on the box could open. */
export function Product({ id, demoOn, onDone, onHome, openProduct }) {
  const [lang, setLang] = useState(langNow), t = PT[lang], P = t.prod, x = byId(id), day = pageDay(), [inn, setInn] = useState(() => !!x && !demoOn && (loadPass() || blank()).items.some(i => !i.end && i.name === x.name)); useEffect(() => { window.scrollTo(0, 0); }, [id]);
  const top = <Top lang={lang} pick={l => { setLang(l); try { localStorage.setItem('rebound.lang', l); } catch (e) { /* blocked */ } }} onHome={onHome} />, set = x && SETS.find(s => s.items.includes(x.id));
  if (!x) return <div className="pass">{top}<main className="ps-main one"><section className="ps-empty"><Face kind="other" zz size={150} /><h1>{P.bad}</h1><button className="big" onClick={() => onDone('mine')}>{P.back}</button></section></main></div>;
  return (<div className="pass">{top}<main className="ps-main one"><section className="ps-empty bg-prod"><p className="ps-small">{P.h}</p><Face kind={x.kind} size={190} /><h1>{x.name}</h1><dl><div><dt>{P.line}</dt><dd>{x.brand} · {x.line}</dd></div><div><dt>{P.step}</dt><dd>{KINDS[x.kind][lang]}</dd></div></dl>
    {inn ? <><p className="ps-got">{P.inn}</p><button className="big" onClick={() => onDone('mine')}>{P.back}</button></> : <button className="big" onClick={() => { play('wake'); if (demoOn) { onDone('mine', { name: x.name, kind: x.kind, go: true }); return; } savePass(addItem(loadPass() || blank(), { name: x.name, kind: x.kind }, day, true)); setInn(true); }}>{P.put}</button>}
    <button className="st-ghost" onClick={() => { play('stamp'); if (!demoOn) { const q = loadPass() || blank(); savePass({ ...q, cart: [...new Set([...(q.cart || []), x.id])] }); } onDone('mine', { cart: x.id }); }}>{t.order.add}</button>
    <a className="st-ghost" href={x.url} target="_blank" rel="noopener noreferrer">{t.nudge.buy(x.brand)}</a>
    {set && <div className="bg-goes"><p className="st-q">{P.goes(x.brand)}</p><div className="bg-alt">{set.items.filter(i => i !== x.id).map(byId).map(y => <button key={y.id} onClick={() => { play('pop'); openProduct(y.id); }}><Face kind={y.kind} size={40} /><span><b>{y.name}</b>{KINDS[y.kind][lang]}</span></button>)}</div><a href={set.url} target="_blank" rel="noopener noreferrer">{t.nudge.src}</a></div>}
    <div className="ps-qr small"><QR text={`${origin()}/#/product/${x.id}`} /></div><p className="ps-small">{P.qr}</p><p className="ps-small">{P.demo}</p></section></main></div>);
}
