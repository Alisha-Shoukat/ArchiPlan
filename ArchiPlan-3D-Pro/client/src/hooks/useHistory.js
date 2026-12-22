import { useState, useCallback } from 'react';
/** Undo/redo over whole-plan snapshots; a new edit discards the redo stack. */
export function useHistory() {
  const [h, set] = useState({ past: [], now: null, next: [] });
  return {
    plan: h.now,
    load: useCallback((now) => set({ past: [], now, next: [] }), []),
    commit: (now) => set((s) => ({ past: [...s.past.slice(-50), s.now], now, next: [] })),
    undo: () => set((s) => s.past.length ? { past: s.past.slice(0, -1), now: s.past.at(-1), next: [s.now, ...s.next] } : s),
    redo: () => set((s) => s.next.length ? { past: [...s.past, s.now], now: s.next[0], next: s.next.slice(1) } : s),
  };
}
