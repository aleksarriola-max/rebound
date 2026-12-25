import { useEffect, useState } from 'react';
export default function useOnline() {
  const now = () => typeof navigator === 'undefined' || navigator.onLine !== false, [on, setOn] = useState(now);
  useEffect(() => { const f = () => setOn(now()); window.addEventListener('online', f); window.addEventListener('offline', f); return () => { window.removeEventListener('online', f); window.removeEventListener('offline', f); }; }, []);
  return on;
}
