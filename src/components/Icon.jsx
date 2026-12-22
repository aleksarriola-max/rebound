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
  cleanser: 'M9 3h6v3H9zM8 6h8l1 3v10a2 2 0 01-2 2H9a2 2 0 01-2-2V9zM10 13h4',
  serum: 'M10 3h4v3h-4zM12 6v2M8 10a4 4 0 018 0v9a2 2 0 01-2 2h-4a2 2 0 01-2-2zM10 15h4',
  cream: 'M5 10h14v7a3 3 0 01-3 3H8a3 3 0 01-3-3zM6 7h12v3H6zM9 14h6',
  sun: 'M12 8a4 4 0 110 8 4 4 0 010-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  active: 'M10 3h4v5l4 9a2 2 0 01-2 3H8a2 2 0 01-2-3l4-9zM8.5 14h7',
  mask: 'M4 9c0-3 3.6-5 8-5s8 2 8 5-1 9-8 11C5 18 4 12 4 9zM9 10h.01M15 10h.01M10 15c1.3.8 2.7.8 4 0',
  check: 'M12 3a9 9 0 110 18 9 9 0 010-18zM8 12.5l2.7 2.7L16 9.8',
  shield: 'M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6zM9 12l2 2 4-4',
  book: 'M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3zM8 20a3 3 0 010-6h10',
  clock: 'M12 3a9 9 0 110 18 9 9 0 010-18zM12 7v5l3 2',
};
export default function Icon({ n, size = 22 }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]} /></svg>;
}
