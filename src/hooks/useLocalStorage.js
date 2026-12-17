import { useCallback, useEffect, useState } from 'react';

/** useState that is mirrored to localStorage (JSON-encoded). */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      if (value === null || value === undefined) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage might be full or disabled; the app still works in memory */
    }
  }, [key, value]);

  const set = useCallback((next) => setValue(next), []);
  return [value, set];
}
