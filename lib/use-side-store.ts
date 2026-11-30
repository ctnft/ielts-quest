"use client";

import { useSyncExternalStore } from "react";
import { getServerSideSnapshot, getSideSnapshot, subscribeSide, type SideStore } from "./side-quest-store";

export function useSideStore(): SideStore {
  return useSyncExternalStore(subscribeSide, getSideSnapshot, getServerSideSnapshot);
}
