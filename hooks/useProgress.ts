"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { ProgressMap } from "@/data/types";
import { getStorageKey } from "@/lib/progress";

const EMPTY_PROGRESS: ProgressMap = {};

const listeners = new Set<() => void>();

const snapshotCache = new Map<string, { raw: string; value: ProgressMap }>();

function readProgressSnapshot(planoId: string): ProgressMap {
  if (typeof window === "undefined") return EMPTY_PROGRESS;

  const raw = localStorage.getItem(getStorageKey(planoId)) ?? "{}";
  const cached = snapshotCache.get(planoId);

  if (cached?.raw === raw) {
    return cached.value;
  }

  try {
    const value = JSON.parse(raw) as ProgressMap;
    snapshotCache.set(planoId, { raw, value });
    return value;
  } catch {
    snapshotCache.set(planoId, { raw: "{}", value: EMPTY_PROGRESS });
    return EMPTY_PROGRESS;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit() {
  snapshotCache.clear();
  listeners.forEach((listener) => listener());
}

function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function useProgress(planoId: string) {
  const hydrated = useHydrated();

  const progress = useSyncExternalStore(
    subscribe,
    () => readProgressSnapshot(planoId),
    () => EMPTY_PROGRESS,
  );

  const updateProgress = useCallback(() => {
    emit();
  }, []);

  return { progress, updateProgress, hydrated };
}
