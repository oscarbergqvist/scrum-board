import { useState } from 'react';

// Persists state to localStorage under `key`, scoped to this browser (the
// app has no user accounts, and multiple people share one board over the
// LAN, so per-browser is the only sensible scope for things like dashboard
// layout).
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setStoredValue = (next) => {
    setValue((prev) => {
      const resolved = typeof next === 'function' ? next(prev) : next;
      try {
        localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        // Storage unavailable (quota, private browsing) — state still
        // updates for this session, it just won't persist.
      }
      return resolved;
    });
  };

  return [value, setStoredValue];
}
