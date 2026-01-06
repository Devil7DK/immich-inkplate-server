import { useCallback, useState } from 'react';

export const usePersistedState = <T>(
  key: string,
  defaultValue: T | (() => T),
): [T, (value: T | ((prevState: T) => T)) => void] => {
  const [state, setState] = useState<T>(() => {
    try {
      const storedValue = localStorage.getItem(key);
      if (storedValue !== null) {
        return JSON.parse(storedValue) as T;
      }

      if (typeof defaultValue === 'function') {
        return (defaultValue as () => T)();
      } else {
        return defaultValue;
      }
    } catch (error) {
      console.error('Failed to retrieve persisted state:', error);
      if (typeof defaultValue === 'function') {
        return (defaultValue as () => T)();
      } else {
        return defaultValue;
      }
    }
  });

  const setPersistedState = useCallback(
    (value: T | ((prevState: T) => T)) => {
      try {
        setState((prevState) => {
          const newValue = value instanceof Function ? value(prevState) : value;
          localStorage.setItem(key, JSON.stringify(newValue));
          return newValue;
        });
      } catch (error) {
        console.error('Failed to persist state:', error);
      }
    },
    [key],
  );

  return [state, setPersistedState];
};
