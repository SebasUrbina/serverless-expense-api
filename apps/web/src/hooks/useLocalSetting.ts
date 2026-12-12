import { useSyncExternalStore } from 'react';

function subscribe(listener: () => void) {
  window.addEventListener('storage', listener);
  window.addEventListener('seva-setting', listener);
  return () => {
    window.removeEventListener('storage', listener);
    window.removeEventListener('seva-setting', listener);
  };
}

const fallback = new Map<string, string>();
function read(key: string) {
  if (fallback.has(key)) return fallback.get(key);
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function useLocalSetting(key: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  function write(next: string) {
    try {
      localStorage.setItem(key, next);
      fallback.delete(key);
    } catch {
      fallback.set(key, next);
    }
    window.dispatchEvent(new Event('seva-setting'));
  }
  return [value, write] as const;
}
