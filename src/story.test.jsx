import { it, expect } from 'vitest';
import React from 'react';
import fs from 'fs';
import { renderToString } from 'react-dom/server';
import { STORY } from './storyText.js';
import Story from './views/Story.jsx';
import { RenCard, GUIDE } from './components/Ren.jsx';
import { CLIPS } from './components/Scene.jsx';
import { buildCtx } from './engine.js';
import { tapOf } from './tap.js';
import { sheetSays } from './engine.js';
import { planFrom } from './paper.js';
import { INIT, viewOf, minePlan } from './App.jsx';
const ctx = (pid, day, x) => buildCtx(viewOf({ ...INIT, screen: 'app', pid, day, ...x })), shape = o => (o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, shape(o[k])])) : typeof o);
it('both languages say the same things', () => expect(shape(STORY.es)).toEqual(shape(STORY.en)));
it('the date in the story is the one in Maya\'s plan and on the sheet', () => {
  const d = tapOf(ctx('maya', 3), 'ret', 3); expect([d.st, d.from]).toEqual(['wait', 21]);
  for (const l of ['en', 'es']) { expect(sheetSays(STORY[l].sheet.paper.join('\n')).ret.days).toEqual([21]); for (const k of ['ok', 'ai', 'aiOff']) expect(STORY[l].sheet[k]).toContain('21'); expect(STORY[l].set.say + STORY[l].wake.say).toMatch(/21.*21/s); }
});
it('every scene has its clip, its still picture and a description', () => { for (const c of CLIPS) { for (const x of ['mp4', 'webp']) expect(fs.existsSync(`public/night/${c}.${x}`), c + x).toBe(true); expect(STORY.en.alt[c]).toBeTruthy(); } });
it('the first screen asks for one thing and says the people are invented', () => { const c = ctx('maya', 14), h = renderToString(<Story plans={{ maya: c }} day3={ctx('maya', 3)} />); expect(h.match(/class="big"/g)).toHaveLength(1); expect(h).toMatch(/invented/); });
it('Ren never says he is awake before the clinic\'s date, nor without a date', () => {
  for (let day = 1; day <= 14; day++) expect(renderToString(<RenCard c={ctx('maya', day)} day={day} />)).not.toContain('Ren is awake');
  expect(renderToString(<RenCard c={ctx('jordan', 14)} day={14} />)).toContain('Ren is awake');
  const custom = planFrom('Microneedling', [{ id: 'ret', day: 30 }], null); expect(renderToString(<RenCard c={ctx('custom', 10, { custom })} day={10} />).replace(/<!-- -->/g, '')).toContain('20 more nights');
});
it('each main screen explains itself in two sentences or so', () => { for (const k of ['today', 'whatif', 'shelf', 'checkin', 'more']) expect(GUIDE[k][1].length).toBeLessThan(150); });
it('without a date from the clinic, no date is made up', () => {
  for (const proc of ['Microneedling', 'Fractional laser', 'Chemical peel']) { const h = renderToString(<RenCard c={ctx('custom', 14, { custom: minePlan({ proc, ago: 20, know: false, until: 5 }) })} day={14} />); expect(h).toContain('Ren is asleep'); expect(h).toContain('Ask your clinic'); expect(h).not.toMatch(/day \d/); }
});
