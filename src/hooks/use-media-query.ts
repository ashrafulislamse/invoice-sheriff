"use client";

import { useSyncExternalStore } from "react";

interface QueryEntry {
  subscribe: (callback: () => void) => () => void;
  getSnapshot: () => boolean;
}

const queryCache = new Map<string, QueryEntry>();

function getQueryEntry(query: string): QueryEntry {
  let entry = queryCache.get(query);
  if (!entry) {
    entry = buildQueryEntry(query);
    queryCache.set(query, entry);
  }
  return entry;
}

function buildQueryEntry(query: string): QueryEntry {
  const media = typeof window !== "undefined" ? window.matchMedia(query) : null;
  return {
    subscribe: (callback: () => void) => {
      if (!media) return () => {};
      media.addEventListener("change", callback);
      return () => media.removeEventListener("change", callback);
    },
    getSnapshot: () => (media ? media.matches : false),
  };
}

/**
 * SSR-safe media query hook via useSyncExternalStore.
 * Returns false on the server; hydration settles to the real value.
 */
export function useMediaQuery(query: string): boolean {
  const entry = getQueryEntry(query);
  return useSyncExternalStore(entry.subscribe, entry.getSnapshot, () => false);
}

export function useIsDesktop(): boolean {
  return useMediaQuery("(min-width: 1024px)");
}