import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { steadyHands } from './steady.js';
import './styles.css';
steadyHands(document);
createRoot(document.getElementById('root')).render(<App />);

if (import.meta.env.PROD && 'serviceWorker' in navigator) window.addEventListener('load', () => {
  /* The first visit loads before the worker is in charge, so it is told which files the page used: that is what makes offline work from day one. */
  navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then(reg => reg.active.postMessage({ keep: performance.getEntriesByType('resource').map(r => r.name) })).catch(() => {});
});
