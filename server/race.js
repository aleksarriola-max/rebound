/* Ask one model; if it is slow or fails, ask the other too. The first good answer wins, so one slow model does not make a person wait. */
export function race(jobs, ok, wait = 4500, limit = 22000) {
  return new Promise(done => {
    const errs = []; let next = 0, open = 0, over = false, tm = null; const end = v => { if (!over) { over = true; clearTimeout(tm); clearTimeout(cap); done(v); } }, cap = setTimeout(() => end({ errs: [...errs, 'too slow'] }), limit);
    const go = () => { clearTimeout(tm); if (over || next >= jobs.length) return; const j = jobs[next++]; open++; if (next < jobs.length) tm = setTimeout(go, wait);
      Promise.resolve().then(j.run).then(v => { open--; const g = ok(v); if (g) end({ value: g, by: j.name }); else { errs.push(j.name + ': no good answer'); next < jobs.length ? go() : open || end({ errs }); } }, e => { open--; errs.push(j.name + ': ' + String(e && e.message || e).slice(0, 120)); next < jobs.length ? go() : open || end({ errs }); }); };
    go();
  });
}
