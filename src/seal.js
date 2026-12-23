/* The clinic's seal. The short check inside a code only catches typing errors: anyone can work it out again.
   This is a real signature (ECDSA P-256, built into the browser). The clinic's device holds a key that cannot be copied out;
   the plan link carries the signature; the patient's phone checks it. Change one character and it does not open.
   Four words stand for the clinic's key, so a person can compare them with the printed card.
   Idea from two of our own projects: StoryForge (signed records) and Vuelta (a seal you can break).
   What it does not do: prove who the clinic is. For that, L'Oréal or a clinic network would have to vouch for each key. */
const NAME = 'rebound-plan-v1|', ALG = { name: 'ECDSA', namedCurve: 'P-256' }, SIG = { name: 'ECDSA', hash: 'SHA-256' };
const WORDS = 'amber apple arrow autumn basil beach birch blue bread bridge brook canoe candle cedar cherry cloud clover copper coral cotton daisy dune ember fern field finch forest garden ginger hazel honey island ivory jade juniper lake lantern lemon linen maple meadow mint moon moss oak olive orchid otter paper pear pebble pine plum quill rain river robin sage silver spruce stone sun tulip willow'.split(' ');
const enc = t => new TextEncoder().encode(t);
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export async function wordsOf(pub) { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', un64(pub))); return [0, 1, 2, 3].map(i => WORDS[h[i] % 64]).join(' · '); }

export async function newKey() { const k = await crypto.subtle.generateKey(ALG, false, ['sign', 'verify']); return { priv: k.privateKey, pub: b64(await crypto.subtle.exportKey('raw', k.publicKey)) }; }
/* One key per clinic device, kept where page code can use it but not read it. */
function store(mode, fn) {
  return new Promise((ok, no) => {
    const o = indexedDB.open('rebound', 1);
    o.onupgradeneeded = () => o.result.createObjectStore('keys'); o.onerror = () => no(o.error);
    o.onsuccess = () => { const t = o.result.transaction('keys', mode), r = fn(t.objectStore('keys')); t.oncomplete = () => { o.result.close(); ok(r.result); }; t.onerror = () => no(t.error); };
  });
}
let mem = null;
export async function clinicKey() {
  if (mem) return mem;
  try { mem = await store('readonly', s => s.get('clinic')); } catch (e) { /* storage blocked: a key for this visit only */ }
  if (!mem) { mem = await newKey(); try { await store('readwrite', s => s.put(mem, 'clinic')); } catch (e) { /* same */ } }
  return mem;
}
export async function sealCode(code, key) { return `${code}~${key.pub}~${b64(await crypto.subtle.sign(SIG, key.priv, enc(NAME + code)))}`; }
/* 'ok' only if the signature matches every character; anything else is 'broken' or 'none' */
export async function openSeal(text) {
  const p = String(text || '').split('~');
  if (p.length === 1) return { state: 'none', code: p[0] };
  if (p.length !== 3) return { state: 'broken' };
  try {
    const key = await crypto.subtle.importKey('raw', un64(p[1]), ALG, false, ['verify']);
    if (await crypto.subtle.verify(SIG, key, un64(p[2]), enc(NAME + p[0]))) return { state: 'ok', code: p[0], pub: p[1], words: await wordsOf(p[1]) };
  } catch (e) { /* not a key or not a signature */ }
  return { state: 'broken' };
}
