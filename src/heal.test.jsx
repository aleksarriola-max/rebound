import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import HealSequence, { frameUrl, dayOfFrame, FRAMES } from './components/HealSequence.jsx';
import Start from './views/Start.jsx';

it('frames map to recovery days 0..28', () => {
  expect(FRAMES).toBe(48);
  expect(frameUrl(0)).toBe('/3d/heal/f0001.webp');
  expect(frameUrl(47)).toBe('/3d/heal/f0048.webp');
  expect(dayOfFrame(0)).toBe(0);
  expect(dayOfFrame(47)).toBe(28);
});
it('renders the first frame as an image before the canvas takes over', () => {
  const h = renderToString(<HealSequence />).replace(/<!-- -->/g, '');
  expect(h).toContain('/3d/heal/f0001.webp');
  expect(h).toContain('Day 0');
  expect(h).toMatch(/role="slider"/);
  expect(h).toMatch(/aria-valuemin="0"/);
  expect(h).toMatch(/aria-valuemax="28"/);
  expect(h).toMatch(/aria-valuenow="0"/);
  expect(h).toMatch(/aria-valuetext="Day 0 of 28, demo"/);
});
it('start screen leads with the healing sequence', () => {
  const h = renderToString(<Start loadPersona={() => {}} startOnboard={() => {}} openPharm={() => {}} />);
  expect(h).toContain('/3d/heal/f0001.webp');
});
