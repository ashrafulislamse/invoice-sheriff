/**
 * Minimal observable store used by the mock service layer.
 * UI-side React binding lives in `src/hooks/use-store.ts` so this module
 * stays importable from both server and client code.
 */

export interface Store<T> {
  getSnapshot: () => T;
  subscribe: (listener: () => void) => () => void;
  set: (updater: (prev: T) => T) => void;
  patch: (partial: Partial<T>) => void;
}

export function createStore<T>(initial: T): Store<T> {
  let state = initial;
  const listeners = new Set<() => void>();

  const emit = () => {
    for (const listener of listeners) listener();
  };

  return {
    getSnapshot: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    set: (updater: (prev: T) => T) => {
      state = updater(state);
      emit();
    },
    patch: (partial: Partial<T>) => {
      state = { ...state, ...partial };
      emit();
    },
  };
}

/** Simulated network latency so loading states behave realistically in demo mode. */
export function simulateLatency(ms = 450): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}