import type { Task } from "../types/board";

export function hasCycle(
  tasks: readonly Task[],
  taskId: string,
  blockerId: string | null,
): boolean {
  if (blockerId === null) return false;
  if (blockerId === taskId) return true;

  const taskMap = new Map(tasks.map((t) => [t.id, t]));
  const visited = new Set<string>();

  let currentTask = taskMap.get(blockerId);
  if (!currentTask) return false;
  let currentId = currentTask.blockedById;

  while (currentId !== null) {
    if (currentId === taskId) return true;
    if (visited.has(currentId)) return false;

    visited.add(currentId);

    currentTask = taskMap.get(currentId);
    if (!currentTask) return false;

    currentId = currentTask.blockedById ?? null;
  }
  return false;
}
