import { describe, it, expect } from 'vitest';
import { questionsFor, judge } from './teach.js';
import { buildCtx } from './engine.js';
import { INIT, viewOf } from './App.jsx';
import { PERS } from './data.js';

const ctx = (pid, extra = {}) => buildCtx(viewOf({ ...INIT, screen: 'app', pid, day: 14, ...extra }));
const q = (c, id) => questionsFor(c).find(x => x.ruleId === id);

describe('teach-back', () => {
  it('asks exactly four questions on ret, flags, beach, gym', () => expect(questionsFor(ctx('maya')).map(x => x.ruleId)).toEqual(['ret', 'flags', 'beach', 'gym']));
  it('each question has a plain title', () => expect(questionsFor(ctx('maya')).map(x => x.title)).toEqual(['Restarting your retinoid', 'Fever and spreading warmth', 'A long beach day', 'A hard gym session']));
  it('right_by_tap', () => { const x = q(ctx('maya'), 'ret'); expect(judge(x, { key: `wait:${x.correct.day}` }).result).toBe('right'); });
  it('right_by_voice', () => expect(judge(q(ctx('maya'), 'ret'), 'not until day 21').result).toBe('right'));
  it('wrong_day', () => expect(judge(q(ctx('maya'), 'ret'), 'day 14').result).toBe('wrong'));
  it('use when it must wait is wrong', () => expect(judge(q(ctx('maya'), 'ret'), 'yes I use it tonight').result).toBe('wrong'));
  it('negation_is_never_guessed', () => expect(judge(q(ctx('maya'), 'ret'), "i will use it, no wait, i won't").result).toBe('unsure'));
  it('wait without a day asks again', () => expect(judge(q(ctx('maya'), 'ret'), 'I would wait').result).toBe('unsure'));
  it('spanish_and_spanglish', () => {
    expect(judge(q(ctx('maya'), 'ret'), 'no hasta el día 21').result).toBe('right');
    expect(judge(q(ctx('maya'), 'ret'), 'wait hasta day veintiuno').result).toBe('right');
  });
  it('custom_overrides_drive_answers', () => {
    const custom = { base: 'maya', over: { ret: 28 }, fields: { id: 'custom', name: 'Sofia', fitz: 'V', proc: 'Microneedling', goal: 'x', event: { day: 35, label: 'Wedding' }, clinic: PERS.maya.clinic } };
    const x = q(ctx('custom', { custom }), 'ret');
    expect(x.correct).toMatchObject({ kind: 'wait', day: 28 });
    expect(judge(x, 'not until day 21').result).toBe('wrong');
  });
  it('call_question', () => expect(judge(q(ctx('jordan'), 'flags'), 'llamo a la clínica hoy').result).toBe('right'));
  it('every question has a tap answer that is right and two explanations', () => {
    for (const pid of ['maya', 'jordan', 'samuel']) for (const x of questionsFor(ctx(pid))) {
      expect(x.options.some(o => judge(x, { key: o.key }).result === 'right')).toBe(true);
      expect(x.explain).toHaveLength(2);
      expect(x.explain[0]).not.toBe(x.explain[1]);
    }
  });
});
