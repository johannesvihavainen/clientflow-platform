'use client';

import { useSyncExternalStore } from 'react';
import type { Inquiry } from './types';
import { createDemoInquiries, INQUIRIES_UPDATED_EVENT, loadInquiries, STORAGE_KEY } from './storage';

const serverSnapshot: Inquiry[] = [];
const defaultDemo: Inquiry[] = createDemoInquiries();
let lastRaw: string | null | undefined;
let lastSnapshot: Inquiry[] = defaultDemo;

function getSnapshot(): Inquiry[] {
  if (typeof window === 'undefined') return serverSnapshot;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === lastRaw) return lastSnapshot;
    lastRaw = raw;
    // No side effects during React render: show defaults without writing storage.
    lastSnapshot = raw === null ? defaultDemo : loadInquiries();
    return lastSnapshot;
  } catch {
    return serverSnapshot;
  }
}

function subscribe(onChange: () => void): () => void {
  function onStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY) onChange();
  }
  window.addEventListener('storage', onStorage);
  window.addEventListener(INQUIRIES_UPDATED_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(INQUIRIES_UPDATED_EVENT, onChange);
  };
}

/** Stable snapshots ensure useSyncExternalStore does not enter a render loop. */
export function useInquiries(): Inquiry[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => serverSnapshot);
}
