"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import type { ProgressMap } from "@/data/types";
import { fetchProgress } from "@/app/actions/progress";
import {
  hasProgressData,
  mergeProgress,
  persistProgress,
  syncLocalFromRemote,
  getLocalProgressIfAny,
} from "@/lib/progress-sync";
import { getProgress, getStorageKey, saveProgress } from "@/lib/progress";
import {
  getLegacyProgressStorageKey,
  getLegacyProgressUpdatedStorageKey,
  getProgressUpdatedStorageKey,
  migrateStorageItem,
} from "@/lib/storage-keys";

const EMPTY_PROGRESS: ProgressMap = {};
const SYNC_DEBOUNCE_MS = 1500;

const listeners = new Set<() => void>();
const snapshotCache = new Map<string, { raw: string; value: ProgressMap }>();

function readProgressSnapshot(planoId: string, userId: string): ProgressMap {
  if (typeof window === "undefined") return EMPTY_PROGRESS;

  const cacheKey = `${userId}:${planoId}`;
  const storageKey = getStorageKey(planoId, userId);
  migrateStorageItem(getLegacyProgressStorageKey(planoId, userId), storageKey);
  const raw = localStorage.getItem(storageKey) ?? "{}";
  const cached = snapshotCache.get(cacheKey);

  if (cached?.raw === raw) {
    return cached.value;
  }

  try {
    const value = JSON.parse(raw) as ProgressMap;
    snapshotCache.set(cacheKey, { raw, value });
    return value;
  } catch {
    snapshotCache.set(cacheKey, { raw: "{}", value: EMPTY_PROGRESS });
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

export function useProgress(planoId: string, userId?: string) {
  const hydrated = useHydrated();
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingProgressRef = useRef<ProgressMap | null>(null);
  const initialSyncDone = useRef(false);
  const syncScopeRef = useRef<string | null>(null);

  const progress = useSyncExternalStore(
    subscribe,
    () => (userId ? readProgressSnapshot(planoId, userId) : EMPTY_PROGRESS),
    () => EMPTY_PROGRESS,
  );

  const flushToSupabase = useCallback(
    (nextProgress: ProgressMap) => {
      if (!userId) return;
      pendingProgressRef.current = null;
      void persistProgress(planoId, nextProgress);
    },
    [planoId, userId],
  );

  const scheduleSync = useCallback(
    (nextProgress: ProgressMap) => {
      if (!userId) return;

      pendingProgressRef.current = nextProgress;

      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
      }

      syncTimerRef.current = setTimeout(() => {
        flushToSupabase(nextProgress);
      }, SYNC_DEBOUNCE_MS);
    },
    [userId, flushToSupabase],
  );

  useEffect(() => {
    const scope = userId ? `${userId}:${planoId}` : null;
    if (scope !== syncScopeRef.current) {
      syncScopeRef.current = scope;
      initialSyncDone.current = false;
    }
  }, [planoId, userId]);

  useEffect(() => {
    if (!userId || !hydrated || initialSyncDone.current) return;

    initialSyncDone.current = true;

    void (async () => {
      const local = getLocalProgressIfAny(planoId, userId);
      const { progress: remote, updatedAt } = await fetchProgress(planoId);

      const localHasData = hasProgressData(local);
      const remoteHasData = hasProgressData(remote);

      let merged: ProgressMap;

      if (remoteHasData && localHasData) {
        const updatedKey = getProgressUpdatedStorageKey(planoId, userId);
        migrateStorageItem(
          getLegacyProgressUpdatedStorageKey(planoId, userId),
          updatedKey,
        );
        const localUpdated = localStorage.getItem(updatedKey);
        const preferLocal = Boolean(
          localUpdated && updatedAt && new Date(localUpdated) > new Date(updatedAt),
        );
        merged = mergeProgress(local, remote, preferLocal);
        if (preferLocal) {
          await persistProgress(planoId, merged);
        }
      } else if (remoteHasData) {
        merged = remote;
      } else if (localHasData) {
        merged = local;
        await persistProgress(planoId, merged);
      } else {
        merged = {};
      }

      syncLocalFromRemote(planoId, merged, userId);
      emit();
    })();
  }, [planoId, userId, hydrated]);

  useEffect(() => {
    if (!userId) return;

    const handlePageHide = () => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
      const pending =
        pendingProgressRef.current ?? getProgress(planoId, userId);
      if (hasProgressData(pending)) {
        void persistProgress(planoId, pending);
      }
    };

    window.addEventListener("pagehide", handlePageHide);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") handlePageHide();
    });

    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [planoId, userId]);

  const updateProgress = useCallback(
    (next?: ProgressMap) => {
      if (!userId) return;

      const value = next ?? getProgress(planoId, userId);
      saveProgress(planoId, value, userId);
      localStorage.setItem(
        getProgressUpdatedStorageKey(planoId, userId),
        new Date().toISOString(),
      );
      scheduleSync(value);
      emit();
    },
    [planoId, userId, scheduleSync],
  );

  return { progress, updateProgress, hydrated };
}
