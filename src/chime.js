/* Small sounds made on the spot, no files. Only after a press, and only if the person left sound on. */
let ac = null, on = true;
try { on = localStorage.getItem('rebound.sound') !== 'off'; } catch (e) { /* storage blocked */ }
export const soundOn = () => on;
export function setSound(v) { on = v; try { localStorage.setItem('rebound.sound', v ? 'on' : 'off'); } catch (e) { /* storage blocked */ } }
function note(f, at, len, type = 'sine', vol = .07, to = f) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02); }
const S = {
  pop: () => note(420, 0, .11, 'sine', .06, 720),
  no: () => { note(330, .12, .16, 'triangle', .07, 260); note(247, .32, .24, 'triangle', .07, 190); },
  soft: () => { note(523, .1, .3); note(659, .24, .4); },
  tap: () => { note(1180, .55, .08, 'sine', .05); note(1180, .68, .12, 'sine', .05); },
  worry: () => { note(392, .1, .3, 'triangle', .05); note(370, .4, .5, 'triangle', .05); },
  read: () => { for (let i = 0; i < 6; i++) note(700 + i * 60, i * .12, .05, 'square', .012); },
  stamp: () => note(150, 0, .16, 'triangle', .14, 70),
  thud: () => { note(150, 1.02, .18, 'triangle', .16, 62); note(1200, 1.05, .05, 'sine', .02); },
  tick: () => note(860, 0, .035, 'sine', .03),
  wake: () => [523, 659, 784, 1047].forEach((f, i) => note(f, .5 + i * .11, .34, 'triangle', .07)),
};
export function play(k) { if (!on || typeof window === 'undefined') return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); S[k] && S[k](); } catch (e) { /* no sound here */ } }
