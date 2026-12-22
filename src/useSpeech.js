import { useEffect, useRef, useState } from 'react';

/* Browser speech recognition (Chrome, Edge, Safari). Text only reaches the app as a transcript. */
export const speechLang = l => ({ es: 'es-US', fr: 'fr-FR' }[l] || 'en-US');
export default function useSpeech(onText, current = '', lang = 'en') {
  const Rec = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
  const [on, setOn] = useState(false), [err, setErr] = useState('');
  const rec = useRef(null), cb = useRef(onText), cur = useRef(current);
  cb.current = onText; cur.current = current;
  useEffect(() => () => rec.current && rec.current.abort(), []);
  const start = () => {
    if (!Rec) return;
    const r = new Rec();
    r.lang = speechLang(lang); r.interimResults = true; r.continuous = true;
    let base = cur.current.trim() ? cur.current.trim() + ' ' : '';
    r.onresult = e => {
      let fin = '', mid = '';
      for (let i = e.resultIndex; i < e.results.length; i++) (e.results[i].isFinal ? (fin += e.results[i][0].transcript) : (mid += e.results[i][0].transcript));
      base += fin;
      cb.current((base + mid).trim());
    };
    r.onerror = e => { setErr(e.error === 'not-allowed' ? 'Microphone permission was declined. You can type instead.' : 'Voice stopped. You can try again or type.'); setOn(false); };
    r.onend = () => setOn(false);
    rec.current = r; setErr(''); setOn(true); r.start();
  };
  const stop = () => { rec.current && rec.current.stop(); setOn(false); };
  return { supported: !!Rec, on, err, start, stop };
}
