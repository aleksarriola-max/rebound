import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

/* Product rule: user-facing copy never claims to diagnose, detect infection, grade severity, predict outcomes, treat or cure. */
const BANNED = /\b(diagnos\w*|infection|infected|severity|predict\w*|treat|treats|treated|treatment|cure|cures|cured)\b/i;
const files = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => {
  const p = path.join(dir, d.name);
  return d.isDirectory() ? files(p) : /\.(jsx?|html)$/.test(d.name) && !/\.test\./.test(d.name) ? [p] : [];
});

describe('copy guard', () => {
  const all = [...files('src'), ...files('functions'), 'index.html'];
  it.each(all)('%s has no banned wording', f => {
    const hits = fs.readFileSync(f, 'utf8').split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => BANNED.test(l)
      && !/Never add medical interpretation/.test(l) && !/copy-guard: definition/.test(l) && !/^\s*'diagnos/.test(l) && !(f.endsWith('catalog.js') && /^[a-z]{3}-[a-z0-9-]+\|/.test(l))); // a product's own name is the brand's wording
    expect(hits.map(([n, l]) => `${f}:${n} ${l.trim().slice(0, 80)}`)).toEqual([]);
  });
});
