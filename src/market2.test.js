import { describe, it, expect } from 'vitest';
import { readLabel } from './label.js';
import { remindersFor, icsOf } from './reminders.js';
import { buddyText, clinicMessage } from './buddy.js';
import { buildCtx } from './engine.js';
import { INIT, viewOf } from './App.jsx';
import { PATIENTS } from './data.js';
const ctx = (pid, day, x = {}) => buildCtx(viewOf({ ...INIT, screen: 'app', pid, day, ...x }));

describe('ingredient label against the person\'s own dates', () => {
  const base = 'Aqua, Glycerin, Dimethicone, Butylene Glycol, Phenoxyethanol, ';
  it('the same label gives each person their own date', () => {
    const t = base + 'Retinyl Palmitate';
    expect(readLabel(t, ctx('maya', 14), 14)).toMatchObject({ verdict: 'wait', until: 21 });
    expect(readLabel(t, ctx('samuel', 14), 14)).toMatchObject({ verdict: 'wait', until: 28 });
    expect(readLabel(t, ctx('jordan', 14), 14).verdict).toBe('none');
  });
  it('the latest date wins when there are several actives', () => expect(readLabel(base + 'Glycolic Acid, Kaolin', ctx('maya', 9), 9).until).toBe(28));
  it('harmless acids are not mistaken for exfoliating ones', () => expect(readLabel(base + 'Hyaluronic Acid, Stearic Acid, Citric Acid, Polyacrylic Acid', ctx('maya', 9), 9).found).toEqual([]));
  it('actives with no rule are a question for the clinic', () => expect(readLabel(base + 'Tranexamic Acid', ctx('maya', 14), 14).verdict).toBe('ask'));
  it('a pause still shows when there is also a question', () => expect(readLabel(base + 'Hydroquinone, Retinol', ctx('maya', 9), 9).verdict).toBe('wait'));
  it('a cut-off label is never read as nothing found', () => { expect(readLabel('Aqua, Glycerin', ctx('maya', 9), 9).verdict).toBe('short'); expect(readLabel('', ctx('maya', 9), 9).verdict).toBe('short'); });
  it('French, Spanish and accents', () => {
    expect(readLabel('Acide salicylique', ctx('maya', 9), 9).verdict).toBe('wait');
    expect(readLabel('Ácido glicólico', ctx('maya', 9), 9).verdict).toBe('wait');
    expect(readLabel('RETINOL', ctx('maya', 9), 9).verdict).toBe('wait');
  });
  it('a name split over two lines is still found', () => expect(readLabel('Aqua, Salicylic\nAcid', ctx('maya', 9), 9).verdict).toBe('wait'));
  it('a ticked warning sign comes before any label', () => expect(readLabel(base, ctx('maya', 9, { flagsBy: { 'maya|9': ['Fever or feeling unwell'] } }), 9).verdict).toBe('call'));
});

describe('calendar reminders', () => {
  const c = ctx('maya', 9);
  it('one event per date in the plan, discreet by default', () => {
    const l = remindersFor(c, 9);
    expect(l.filter(r => r.id.startsWith('back')).map(r => r.day)).toEqual([14, 21, 28]);
    const s = icsOf(l);
    for (const w of ['Glycolic', 'Adapalene', 'graduation', 'Graduation', 'procedure']) expect(s).not.toContain(w);
    expect(s).toContain('DTSTART:20261223T190000');
  });
  it('is a well-formed calendar with unique ids and short lines', () => {
    const s = icsOf(remindersFor(c, 9, { names: true })), uid = s.match(/^UID:.*$/gm);
    expect(new Set(uid).size).toBe(uid.length);
    expect((s.match(/BEGIN:VEVENT/g) || []).length).toBe((s.match(/END:VEVENT/g) || []).length);
    for (const line of s.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(s.replace(/\r\n /g, '')).toContain('Glycolic 10');
  });
  it('check-ins can be left out', () => expect(remindersFor(c, 9, { checkin: false }).some(r => r.id.startsWith('check'))).toBe(false));
});

describe('someone who helps', () => {
  it('never carries ratings, warning signs, questions or the name of the procedure unless chosen', () => {
    const c = ctx('maya', 9, { flagsBy: { 'maya|9': ['Fever or feeling unwell'] }, qBy: { maya: ['secret question'] } });
    for (const lang of ['en', 'es', 'fr']) { const t = buddyText(c, 9, { lang }); expect(t).not.toMatch(/icroneedling|secret|Fever or feeling unwell|0–10|Fitzpatrick/); expect(t).toContain('21'); }
    expect(buddyText(c, 9, { proc: true })).toContain('microneedling');
    expect(buddyText(c, 9, { paused: false })).not.toContain('21');
  });
  it('samuel gets his own dates', () => expect(buddyText(ctx('samuel', 10), 10, { lang: 'es' })).toMatch(/glicólico.*28/));
});
describe('clinic messages', () => {
  it('fit the reason, and never put a health detail on a lock screen', () => {
    for (const p of PATIENTS) expect(clinicMessage(p)).not.toMatch(/pain|warmth|laser|peel|swelling|day \d/i);
    expect(clinicMessage({ lvl: 3, why: '' })).toMatch(/today/);
    expect(clinicMessage({ lvl: 2, why: 'Needs a call: missed 1 instruction twice' })).toMatch(/instructions/);
    expect(clinicMessage({ lvl: 0, why: '' })).toBe('');
  });
});
