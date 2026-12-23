import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import Companion from './views/Companion.jsx';
import { buildCtx } from './engine.js';
import { INIT, viewOf, sanitize } from './App.jsx';

const S0 = { ...INIT, screen: 'app', pid: 'maya', day: 9, tab: 'talk' };
const html = S => { const v = viewOf(S); return renderToString(<Companion c={buildCtx(v)} S={v} up={() => {}} go={() => {}} />).replace(/<!-- -->/g, ''); };

it('first visit asks you to make the companion yours', () => {
  const h = html(S0);
  expect(h).toContain('Make it yours');
  expect(h).toContain('never what it decides');
  for (const t of ['Warm', 'Straight to the point', 'Cheerful coach']) expect(h).toContain(t);
});
it('with a persona: its name, the three toggles and the honest note', () => {
  const h = html({ ...S0, persona: { name: 'Luna', tone: 'coach', hue: 'sea' } });
  expect(h).toContain('Luna');
  expect(h).toContain('Cheerful coach');
  expect(h).toContain('ava-sea');
  for (const t of ['Speak out loud', 'Let the crew explain after', 'a second listener for danger', 'it can only raise an alarm', 'Remember what I tell you, on this phone only', 'Talk to my clinic']) expect(h).toContain(t);
});
it('talk is a valid tab and a stored persona is cleaned on load', () => {
  expect(sanitize({ ...INIT, tab: 'talk' }).tab).toBe('talk');
  expect(sanitize({ ...INIT, persona: { name: '', tone: 'x' } }).persona).toMatchObject({ name: 'Ren', tone: 'warm' });
});
