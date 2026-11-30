import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// The inquiry list (models the customer wants to ask about on LINE).
// Kept in sessionStorage: it survives a reload in the same tab, but every new
// visit starts with an empty list. Storage can be unavailable (private mode,
// blocked site data), so every access is guarded.
const KEY = 'vivo-inquiry-v1';
const Ctx = createContext(null);

function load() {
  try {
    // Lists saved by the earlier localStorage version would otherwise stay forever.
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function InquiryProvider({ children }) {
  const [items, setItems] = useState(load);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable: list just won't persist */
    }
  }, [items]);

  // Emptying the list closes the sheet, so the next "Ask on LINE" doesn't pop it open.
  useEffect(() => {
    if (!items.length) setOpen(false);
  }, [items.length]);

  const has = useCallback((code) => items.some((i) => i.code === code), [items]);
  const toggle = useCallback(
    (item) =>
      setItems((xs) => (xs.some((i) => i.code === item.code) ? xs.filter((i) => i.code !== item.code) : [...xs, item])),
    [],
  );
  const remove = useCallback((code) => setItems((xs) => xs.filter((i) => i.code !== code)), []);
  const setSize = useCallback(
    (code, size) => setItems((xs) => xs.map((i) => (i.code === code ? { ...i, size } : i))),
    [],
  );
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({ items, has, toggle, remove, setSize, clear, open, setOpen }),
    [items, has, toggle, remove, setSize, clear, open],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useInquiry = () => useContext(Ctx);
