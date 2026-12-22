import { it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { INIT, viewOf } from './App.jsx';
import { buildCtx } from './engine.js';
import { rulesFor, STATUS_LABEL } from './rules.js';
import { routeQuestion } from './room.js';
import Rules from './views/Rules.jsx';

const ctx = (pid = 'maya', day = 2) => buildCtx(viewOf({ ...INIT, screen: 'app', pid, day }));
it('a third kind of source: public brand data, tested for post-procedure use, never above the clinician', () => {
  expect(STATUS_LABEL['brand-tested']).toMatch(/clinician decides/i);
  for (const pid of ['maya', 'jordan', 'samuel']) {
    const r = rulesFor(ctx(pid)).find(x => x.id === 'pcg');
    expect(r).toMatchObject({ status: 'brand-tested', decides: 'allow' });
    expect(r.source).toMatch(/SkinCeuticals/);
  }
});
it('it sits on the shelf from day 0 and the Room answers from it', () => {
  const c = ctx('maya', 2);
  expect(c.SHELF.find(p => p.id === 'pcg')).toMatchObject({ brand: 'SkinCeuticals', from: 0 });
  expect(routeQuestion('Can I use Phyto Corrective Gel tonight?', c, 2).verdict).toBe('go');
  expect(renderToString(<Rules c={c} S={viewOf({ ...INIT, screen: 'app', pid: 'maya', day: 2 })} go={() => {}} />)).toContain('Brand-tested');
});
