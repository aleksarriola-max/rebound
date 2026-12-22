import { describe, it, expect } from 'vitest';
import { repair, intentOf } from './listen.js';

describe('repair', () => {
  it('splits glued words', () => expect(repair('noesperollamoahora')).toBe('no espero llamo ahora'));
  it('fixes common mis-hearings and contractions', () => expect(repair('I wont use diferin')).toBe("i won't use differin"));
});
describe('intentOf', () => {
  it('english wait with day', () => expect(intentOf('not until day 21')).toMatchObject({ kind: 'wait', day: 21 }));
  it('spanish wait with day', () => expect(intentOf('no hasta el día 21')).toMatchObject({ kind: 'wait', day: 21 }));
  it('spanglish wait with day', () => expect(intentOf('wait hasta day 21')).toMatchObject({ kind: 'wait', day: 21 }));
  it('number words', () => expect(intentOf('not until day twenty one')).toMatchObject({ kind: 'wait', day: 21 }));
  it('english call', () => expect(intentOf('call the clinic today')).toMatchObject({ kind: 'call' }));
  it('spanish call', () => expect(intentOf('llamo a la clínica')).toMatchObject({ kind: 'call' }));
  it('use', () => expect(intentOf('yes I use it')).toMatchObject({ kind: 'use', ambiguous: false }));
  it('self-correction is ambiguous', () => expect(intentOf("i will use it, no wait, i won't")).toMatchObject({ ambiguous: true }));
  it('empty is null', () => expect(intentOf('   ')).toMatchObject({ kind: null }));
});
