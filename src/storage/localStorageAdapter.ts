import { isBoardSnapshot, type BoardSnapshot } from "../types/board";
import type { StorageAdapter } from "./storageAdapter";

export function createLocalStorageAdapter(storageKey = "focusboard_snapshot_v1"): StorageAdapter {
 return {
  load: () => {
   try {
    const raw = localStorage.getItem(storageKey);
    if (raw === null) return null;

    const parsed: unknown = JSON.parse(raw);
    return isBoardSnapshot(parsed) ? parsed : null;
   } catch {
    return null;
   }
  },
  save: (snapshot: BoardSnapshot) => {
   try {
    const raw = JSON.stringify(snapshot);
    localStorage.setItem(storageKey, raw);

   } catch {
     console.log('save error')
   }
  }
 }
}