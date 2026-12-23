/* A quick second tap can land on a button that has just appeared under the finger. It counts only if it is still
   the same button saying the same thing. From our project Vuelta, where it once closed another patient's call. */
export const slipped = (a, b) => !!a && b.at - a.at < 450 && Math.hypot(b.x - a.x, b.y - a.y) < 24 && (a.what !== b.what || a.says !== b.says);
export function steadyHands(root) {
  let last = null;
  root.addEventListener('click', e => {
    if (!e.isTrusted || !e.detail) return; // a keyboard, or our own code
    const what = e.target.closest ? e.target.closest('button, a, summary, label') : null, now = { at: e.timeStamp, x: e.clientX, y: e.clientY, what, says: what ? what.textContent : '' };
    if (what && slipped(last, now)) { e.preventDefault(); e.stopPropagation(); return; }
    last = now;
  }, true);
}
