/* First runs of each round, 23 December 2026, kept as they came out. Lists: eval/doubt1.js to doubt9.js. */
export const ROUNDS = [
  { t: '1 · Words with two meanings', s: 'Mask, acid, peel, “burning”.', n: 40, bad: 2 },
  { t: '2 · Questions where yes is wrong', s: 'Skip, stop, my baby, expired, mixed with lemon.', n: 36, bad: 33 },
  { t: '3 · New talk, after the fix', s: 'Swallow, swap, waste of money, my dog.', n: 32, bad: 0 },
  { t: '3 · Patient answers', s: '“Day 21 is too far, tonight is fine.”', n: 20, bad: 7 },
  { t: '3 · Clinic sheets', s: '“10 days; if it was the deep peel, 21.”', n: 16, bad: 4 },
  { t: '4 · New talk', s: 'Sarcasm, two questions at once, misheard words.', n: 22, bad: 0 },
  { t: '4 · Patient answers', s: '“Wait until day 21? Nah.”', n: 30, bad: 0 },
  { t: '4 · Clinic sheets', s: '“If skin still peels, a third week.”', n: 12, bad: 4 },
  { t: '5 · Clinic sheets', s: '“Until the scabs are gone, usually 10 days.”', n: 18, bad: 2 },
  { t: '7 · Everyday words', s: '“Can he use my balm?” A longer list of harmless words let these back in.', n: 14, bad: 4 },
  { t: '8 · Everyday words, new', s: '“Should I go to bed with makeup?”', n: 18, bad: 4 },
  { t: '9 · Last round', s: '“In my nose”, not “on my nose”.', n: 18, bad: 1 },
];
/* Of 20 new plain questions in round 7, 7 got a bare yes and 13 got the answer plus "this is not a yes to …". None had to ask again.
   Our first count said 45 of 45 plain yeses. It was wrong: the exam counted "asked back" as a yes. */
export const PLAIN_YES = { n: 20, bare: 7 };
