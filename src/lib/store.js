import { useEffect, useState } from "react";

// useState that remembers its value in this browser. Works without storage too.
export function useSaved(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`suite-scout:${key}`)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(`suite-scout:${key}`, JSON.stringify(value));
    } catch {
      // Private browsing can block storage. The page still works.
    }
  }, [key, value]);
  return [value, setValue];
}
