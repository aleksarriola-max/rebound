import React from 'react';
/* Simple line icons, 24px grid, drawn for REBOUND. */
const P = {
  timeline: 'M4 12h16M4 12l3-3M4 12l3 3M9 7v10M15 7v10',
  passport: 'M7 3h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2zM12 8a3 3 0 100 6 3 3 0 000-6zM9 17h6',
  learn: 'M4 6.5C6 5 9 5 12 6.5 15 5 18 5 20 6.5V18c-2-1.5-5-1.5-8 0-3-1.5-6-1.5-8 0zM12 6.5V18',
  clinic: 'M4 20V8l8-4 8 4v12M9 20v-5h6v5M12 8v4M10 10h4',
  pharmacy: 'M9 3h6v4H9zM7 7h10l-1 14H8zM12 11v6M9 14h6',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2',
  box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  clock: 'M12 3a9 9 0 110 18 9 9 0 010-18zM12 7v5l3 2',
};
export default function Icon({ n, size = 22 }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]} /></svg>;
}
