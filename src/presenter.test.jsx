import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import Presenter from './components/Presenter.jsx';

it('presenter shows captions and an accessible label without speaking on the server', () => {
  const h = renderToString(<Presenter text="Your retinoid comes back on day 21." speak mood="again" />);
  expect(h).toContain('Your retinoid comes back on day 21.');
  expect(h).toMatch(/role="img"/);
  expect(h).toMatch(/aria-label="REBOUND guide/);
  expect(h).toContain('data-mood="again"');
});
