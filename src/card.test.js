import { it, expect } from 'vitest';
import { cardHtml } from './card.js';
it('the card carries the QR, the confirmed dates and when to call, with no brand packaging', () => {
  const h = cardHtml({ qrSvg: '<svg id="q"></svg>', proc: 'Chemical peel', lines: ['No retinoid until day 30.', '<b>x</b>'] });
  expect(h).toContain('<svg id="q"></svg>');
  expect(h).toContain('No retinoid until day 30.');
  expect(h).toContain('&lt;b&gt;x&lt;/b&gt;');
  expect(h).toMatch(/Call your clinic the same day/);
  expect(h).not.toMatch(/La Roche|CeraVe|SkinCeuticals|Vichy|L.Or[ée]al/);
});
