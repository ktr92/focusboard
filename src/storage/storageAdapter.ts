import type { BoardSnapshot } from "../types/board";

export interface StorageAdapter {
 load(): BoardSnapshot | null;
 save(snapshot: BoardSnapshot): void;
}

export interface SupabaseAdapter {
loadSnapshot(userId: string): Promise<BoardSnapshot | null>
saveSnapshot(userId: string, snapshot: BoardSnapshot): Promise<void>
}