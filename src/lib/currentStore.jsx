import { createContext, useContext, useMemo, useState } from 'react';
import { DEFAULT_STORE, STORES, storeById } from '../data/stores';

// Which of the two Bangkok stores the visitor is looking at. The lineup and the
// "Visit us" section share it, so picking a store in one place moves the other.

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [id, setId] = useState(DEFAULT_STORE);
  const value = useMemo(() => ({ id, setId, store: storeById(id), stores: STORES }), [id]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside <StoreProvider>');
  return v;
}

/** Segmented "K Village / Central Ladprao" switch. */
export function StoreSwitch({ className = '', onPick }) {
  const { id, setId, stores } = useStore();
  return (
    <div className={`storesw ${className}`.trim()} role="group" aria-label="Choose a store">
      {stores.map((s) => (
        <button
          key={s.id}
          type="button"
          aria-pressed={s.id === id}
          onClick={() => {
            setId(s.id);
            onPick?.(s.id);
          }}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
