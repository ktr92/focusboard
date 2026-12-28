import type { BoardSnapshot } from "../types/board";

export interface StorageAdapter {
 load(): BoardSnapshot | null;
 save(snapshot: BoardSnapshot): void;
}