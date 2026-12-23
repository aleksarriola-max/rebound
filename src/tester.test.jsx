import { it, expect, beforeEach } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { startTest, logEvent, finishTest, loadTests, clearTests, activeTest, summaryOf, asText } from './tester.js';
import TesterBar, { TesterResults } from './components/Tester.jsx';

const mem = {};
beforeEach(() => { for (const k of Object.keys(mem)) delete mem[k]; globalThis.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } }; });

it('a test session records what the person did, with times, and nothing that identifies them', () => {
  startTest(1000);
  logEvent('screen', 'start', 1500); logEvent('call', 'wait', 9000); logEvent('screen', 'room', 20000); logEvent('room', 'ask', 31000);
  const r = finishTest({ sentence: 'It tells you when you can use your skin stuff again', stuck: 'The shelf words', wouldUse: 'yes' }, 61000);
  expect(r).toMatchObject({ seconds: 60, firstDecisionSec: 8, screens: ['start', 'room'], answers: { wouldUse: 'yes' } });
  expect(JSON.stringify(r)).not.toMatch(/name|email|phone/i);
  expect(activeTest()).toBe(null);
  expect(loadTests()).toHaveLength(1);
});
it('results from several testers are summarised honestly, and empty means empty', () => {
  expect(summaryOf([])).toMatchObject({ n: 0 });
  for (const [w, s] of [['yes', 'x'], ['no', ''], ['maybe', 'y']]) { startTest(0); logEvent('call', 'use', 5000); finishTest({ sentence: 's', stuck: s, wouldUse: w }, 60000); }
  const s = summaryOf(loadTests());
  expect(s).toMatchObject({ n: 3, madeTheCall: 3, wouldUse: { yes: 1, maybe: 1, no: 1 }, stuck: 2 });
  expect(asText(loadTests())).toMatch(/Tester 1/);
  clearTests(); expect(loadTests()).toHaveLength(0);
});
it('the bar asks for silence and the results view says when there are none', () => {
  startTest(0);
  expect(renderToString(<TesterBar />)).toMatch(/please don.t ask/i);
  expect(renderToString(<TesterResults />)).toMatch(/No tests on this device yet/);
});
