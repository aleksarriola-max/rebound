/* Presses the three-tap check-in like a finger, never scrolling by hand. Needs playwright and `npx vite preview --port 4199`.
   node eval/press-checkin.mjs [url] */
import { chromium } from 'playwright';
const U = process.argv[2] || 'http://localhost:4199/'; let bad = 0;
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
for (const [width, height] of [[390, 664], [1024, 768], [1366, 650], [1440, 900]]) {
  const p = await (await b.newContext({ viewport: { width, height } })).newPage(); await p.goto(U + '#/maya/9/today'); await p.waitForTimeout(1200);
  for (const t of ['Same', 'None', 'Save']) {
    const l = p.locator(`.qc button:text-is("${t}")`), r = await l.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    const free = await l.evaluate((e, [x, y]) => { const t = document.elementFromPoint(x, y); return !!t && e.contains(t); }, [x, y]);
    if (!free) { bad++; console.log(`${width}x${height} "${t}" is hidden`); break; }
    await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(120); await p.mouse.up(); await p.waitForTimeout(900);
  }
  const ok = await p.getByText('check-in saved').count(); if (!ok) bad++; console.log(`${width}x${height} ${ok ? 'saved' : 'NOT saved'}`);
}
await b.close(); process.exit(bad ? 1 : 0);
