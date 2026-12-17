import React from 'react';
/* Small illustrated empty states, drawn in the REBOUND line style. */
const ART = {
  search: (<><circle cx="32" cy="32" r="26" fill="#E6F3F5" /><g className="e-float"><rect x="24" y="18" width="16" height="28" rx="5" fill="#fff" stroke="#0A6B78" strokeWidth="2" /><rect x="27" y="13" width="10" height="6" rx="2" fill="#0A6B78" /><path d="M29 30a3 3 0 116 0c0 2-3 2-3 4.5M32 39v.5" fill="none" stroke="#0A6B78" strokeWidth="2" strokeLinecap="round" /></g></>),
  listen: (<><circle cx="32" cy="32" r="26" fill="#E6F3F5" /><g className="e-float"><rect x="26" y="16" width="12" height="22" rx="6" fill="#fff" stroke="#0A6B78" strokeWidth="2" /><path d="M21 30a11 11 0 0022 0M32 41v6" fill="none" stroke="#0A6B78" strokeWidth="2" strokeLinecap="round" /></g></>),
  calm: (<><circle cx="32" cy="32" r="26" fill="#E8F4EC" /><g className="e-float"><path d="M20 33l8 8 16-17" fill="none" stroke="#1B7F54" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></g></>),
};
export default function Empty({ art = 'search', title, children }) {
  return (<div className="empty"><svg viewBox="0 0 64 64" aria-hidden="true">{ART[art]}</svg>{title && <b style={{ color: 'var(--ink)', fontSize: 14 }}>{title}</b>}<span>{children}</span></div>);
}
