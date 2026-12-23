import { describe, it, expect } from 'vitest';
import { replyTo, acceptPhrasing, phrase, cleanPersona, intentOf, greeting, TONES } from './companion.js';
import { checkText, ctxFor } from './guards.js';
import { buildCtx } from './engine.js';
import { INIT, viewOf } from './App.jsx';

const ctx = (pid, extra = {}) => buildCtx(viewOf({ ...INIT, screen: 'app', pid, day: 14, ...extra }));
const maya = ctx('maya');

describe('companion persona', () => {
  it('a typed name or tone that is not allowed falls back to safe defaults', () => {
    expect(cleanPersona({ name: '<script>alert(1)</script>Ren', tone: 'evil', hue: 'x', lang: 'de' })).toEqual({ name: 'scriptalert1scriptRe', tone: 'warm', hue: 'rose', lang: 'en' });
    expect(cleanPersona(null).name).toBe('Ren');
    expect(cleanPersona({ name: 'Lucía' }).name).toBe('Lucía');
  });
  it('the tone changes how it talks, never what it decides', () => {
    for (const q of ['Can I use glycolic tonight?', 'Can I go to the gym today?', '¿Puedo ir a la playa?', 'I have a fever and the warmth is spreading', 'what about tanning beds']) {
      const v = Object.keys(TONES).map(tone => replyTo(q, maya, 14, { tone }));
      expect(new Set(v.map(r => r.verdict)).size).toBe(1);
      expect(new Set(v.map(r => r.topic)).size).toBe(1);
    }
  });
  it('a red flag reads the same in every tone, with no cheerful opener', () => {
    const v = Object.keys(TONES).map(tone => replyTo('I have a fever and the warmth is spreading', maya, 14, { tone }).answer);
    expect(new Set(v).size).toBe(1);
  });
});

describe('small talk', () => {
  it('knows greetings, thanks, feelings and plan questions in three languages', () => {
    expect(intentOf('hola')).toBe('greet'); expect(intentOf('Bonjour !')).toBe('greet'); expect(intentOf('merci beaucoup')).toBe('thanks');
    expect(intentOf("I'm so nervous")).toBe('feel'); expect(intentOf('estoy preocupada')).toBe('feel'); expect(intentOf("j'ai peur")).toBe('feel');
    expect(intentOf('what can I use tonight?')).toBe('tonight'); expect(intentOf('¿cómo voy?')).toBe('today'); expect(intentOf('qui es-tu ?')).toBe('who');
    expect(intentOf('my cheek feels hot')).toBe(null);
  });
  it('a product question inside small talk still goes to the rules', () => {
    const r = replyTo('Hi! can I use glycolic tonight?', maya, 14, {});
    expect(r).toMatchObject({ kind: 'route', topic: 'aha', verdict: 'wait' });
    expect(r.answer).toMatch(/21/);
  });
  it('a red flag inside a feeling still goes straight to the clinic', () => expect(replyTo("I'm worried, I have a fever", maya, 14, {})).toMatchObject({ verdict: 'call' }));
  it('"what can I use tonight" lists the shelf as the rules set it, and passes every guard', () => {
    const r = replyTo('What can I use tonight?', maya, 14, {});
    expect(r.answer).toMatch(/Paused: .*Glycolic/);
    expect(checkText(r.answer, ctxFor(maya, 14)).ok).toBe(true);
  });
  it('every small-talk line passes the guards in every language', () => {
    for (const q of ['hi', 'hola', 'bonjour', 'thanks', 'gracias', 'merci', "I'm nervous", 'estoy nerviosa', "j'ai peur", 'how am I doing?', '¿cómo voy?', "où j'en suis ?", 'who are you?', '¿quién eres?', 'qui es-tu ?', 'what can I use tonight', 'qué puedo usar', "qu'est-ce que je peux utiliser"]) {
      const r = replyTo(q, maya, 14, {});
      expect(r.kind, q).toBe('intent');
      expect(checkText(r.answer, ctxFor(maya, 14)).ok, q + ' → ' + r.answer).toBe(true);
    }
    for (const lang of ['en', 'es', 'fr']) expect(checkText(greeting(maya, 14, { lang }).answer, ctxFor(maya, 14)).ok).toBe(true);
  });
  it('answers in the language it was spoken to', () => {
    expect(replyTo('¿cómo voy?', maya, 14, {}).answer).toMatch(/^Día 14/);
    expect(replyTo("où j'en suis ?", maya, 14, {}).answer).toMatch(/^Jour 14/);
  });
});

describe('AI phrasing is only a voice', () => {
  const wait = replyTo('Can I use glycolic tonight?', maya, 14, {});
  it('a faithful phrasing in the persona tone is accepted', () => expect(acceptPhrasing('Not yet, love. Your clinician set glycolic for day 21, so give it a bit more time.', wait, maya, 14).ok).toBe(true));
  it('a phrasing that reverses the advice is rejected', () => expect(acceptPhrasing('Go ahead and use the glycolic tonight, you deserve it.', wait, maya, 14)).toMatchObject({ ok: false }));
  it('a phrasing that drops the date is rejected', () => expect(acceptPhrasing('Not yet. Give it a little more time.', wait, maya, 14)).toMatchObject({ ok: false, why: 'lost the date' }));
  it('a phrasing that invents a number is rejected', () => expect(acceptPhrasing('Wait until day 21, about 3 more nights of patience.', wait, maya, 14)).toMatchObject({ ok: false, why: 'new number 3' }));
  it('a phrasing that reassures is rejected', () => expect(acceptPhrasing("Don't worry, wait for day 21.", wait, maya, 14).ok).toBe(false));
  it('an "ask" that loses the clinic is rejected', () => {
    const ask = replyTo('what about tanning beds', maya, 14, {});
    expect(ask.verdict).toBe('ask');
    expect(acceptPhrasing('Hmm, I am not sure about that one.', ask, maya, 14)).toMatchObject({ ok: false, why: 'lost the clinic' });
  });
  it('red flags and stopped questions are never sent to the AI', async () => {
    let called = 0; const f = async () => { called++; return { ok: true, json: async () => ({ text: 'x' }) }; };
    const call = replyTo('I have a fever', maya, 14, {});
    expect(await phrase(call, {}, [], maya, 14, f)).toMatchObject({ by: 'rules', text: call.answer });
    expect(called).toBe(0);
  });
  it('an unsafe AI phrasing falls back to the rules\' words', async () => {
    const f = async () => ({ ok: true, json: async () => ({ text: 'Sure, use the glycolic tonight!' }) });
    expect(await phrase(wait, {}, [], maya, 14, f)).toMatchObject({ by: 'rules', text: wait.answer });
  });
  it('AI down: the rules\' words, and the flow keeps going', async () => {
    const f = async () => { throw new Error('offline'); };
    expect(await phrase(wait, {}, [], maya, 14, f)).toMatchObject({ by: 'rules', text: wait.answer, why: 'AI not reachable' });
  });
  it('a good phrasing is used and labelled as AI', async () => {
    const f = async () => ({ ok: true, json: async () => ({ text: 'Not yet. Glycolic waits until day 21, your clinician set that.', model: 'm' }) });
    expect(await phrase(wait, {}, [], maya, 14, f)).toMatchObject({ by: 'ai' });
  });
});

describe('phrasings the live model actually produced', () => {
  const wait = replyTo('Can I use glycolic tonight?', maya, 9, { tone: 'coach' });
  it('"You\'re doing great" is reassurance and is rejected, in three languages', () => {
    for (const t of ["You're doing great, just remember not yet, your clinician set day 21.", 'Vas muy bien, pero todavía no: tu clínica fijó el día 21.', "Tu t'en sors très bien, mais pas encore : ta clinique a fixé le jour 21."])
      expect(acceptPhrasing(t, wait, maya, 9).ok, t).toBe(false);
  });
  it('a future date for the paused product is not reversed advice', () => {
    expect(acceptPhrasing('Not yet. You can use glycolic again on day 21, your clinician set that date.', wait, maya, 9).ok).toBe(true);
    expect(acceptPhrasing('Todavía no. Puedes usar el glicólico a partir del día 21, lo fijó tu clínica.', wait, maya, 9).ok).toBe(true);
  });
  it('but "tonight" with a future date is still reversed', () => expect(acceptPhrasing('Use glycolic tonight, and day 21 is your clinician date.', wait, maya, 9).ok).toBe(false));
});

describe('the persona cannot pose as a professional', () => {
  it('a name that claims a medical role falls back to the default', () => {
    for (const n of ['Dr. Lopez', 'Doctor Ren', 'Doctora Ana', 'Nurse Joy', 'Enfermera Sol', 'Dermatologist', 'Médecin Paul', 'Infirmière Léa']) expect(cleanPersona({ name: n }).name, n).toBe('Ren');
    expect(cleanPersona({ name: 'Drew' }).name).toBe('Drew');
  });
});
