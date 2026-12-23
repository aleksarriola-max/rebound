// Accessibility audit of every screen, light and dark: npm i --no-save axe-core playwright, npx vite preview --port 4199, node scripts/a11y.mjs
import { chromium } from 'playwright'; import fs from 'fs';
const axe=fs.readFileSync('node_modules/axe-core/axe.min.js','utf8');
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=swiftshader']});
const agg={}, other=[];
for(const scheme of ['light','dark']){
 const ctx=await b.newContext({viewport:{width:360,height:740},colorScheme:scheme,reducedMotion:'reduce',bypassCSP:true,serviceWorkers:'block'});
 const p=await ctx.newPage(); p.on('pageerror',e=>other.push('ERR '+e.message));
 await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 const urls=['','#/clinic-setup','#/break',...['today','whatif','shelf','checkin','more','timeline','passport','clinic','learn','understood','proof','rules','room','brief','talk','expect','report','brand'].map(t=>'#/samuel/10/'+t)];
 for(const u of urls){ await p.goto('about:blank'); await p.goto('http://localhost:4199/'+u,{waitUntil:'load'}); await p.waitForTimeout(700);
  await p.evaluate(axe); const r=await p.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}));
  for(const v of r.violations){const k=v.id; agg[k]??={impact:v.impact,help:v.help,n:0,ex:new Map()}; for(const n of v.nodes){agg[k].n++; const key=n.html.slice(0,110); if(!agg[k].ex.has(key))agg[k].ex.set(key,scheme+' '+(u||'start')+' :: '+(n.any[0]?.message||n.failureSummary||'').slice(0,150))}}
  const m=await p.evaluate(()=>({ov:document.documentElement.scrollWidth-innerWidth,small:[...document.querySelectorAll('button,a,input,summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.height<24)}).map(e=>e.className+':'+(e.textContent||'').slice(0,20)+':'+Math.round(e.getBoundingClientRect().height)).slice(0,5),tiny:[...new Set([...document.querySelectorAll('.view *')].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>(e.className.baseVal??e.className)+'/'+e.tagName+'/'+getComputedStyle(e).fontSize))].slice(0,8)}));
  if(scheme=='light'&&(m.ov>0||m.small.length||m.tiny.length)) other.push(u+' '+JSON.stringify(m)); }
 await ctx.close(); }
for(const [k,v] of Object.entries(agg)){console.log(`\n## ${k} [${v.impact}] x${v.n} ${v.help}`);[...v.ex].slice(0,+process.argv[2]||9).forEach(([h,m])=>console.log('  ',m,'\n      ',h))}
console.log('\n'+other.join('\n')); await b.close();
