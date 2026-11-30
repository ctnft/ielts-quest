"use client";

import { useSyncExternalStore } from "react";
import {
  getProfileSnapshot,
  getServerProfileSnapshot,
  subscribeProfile,
  type GameProfile,
} from "./game-store";
import {
  getServerWritingSnapshot,
  getWritingSnapshot,
  subscribeWriting,
  type WritingStore,
} from "./writing-drafts";

/**
 * The single React binding to the saved game profile (localStorage via game-store.ts).
 * Every view that reads progress uses this hook, so Dashboard, World Map and Reading
 * stay in sync — including across tabs. Server render and hydration use DEFAULT_PROFILE.
 */
export function useGameProfile(): GameProfile {
  return useSyncExternalStore(subscribeProfile, getProfileSnapshot, getServerProfileSnapshot);
}

/** Writing drafts and submission history (lib/writing-drafts.ts), kept in sync across views. */
export function useWritingStore(): WritingStore {
  return useSyncExternalStore(subscribeWriting, getWritingSnapshot, getServerWritingSnapshot);
}

const noopSubscribe = () => () => {};

/** False during server render and hydration, true once running in the browser. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
