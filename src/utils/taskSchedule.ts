import type { Task } from "../types/board";

export function getTodayIso(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isTaskLockedByDate(task: Task, todayIso: string): boolean {
 return !task.completed && task.startDate !== null && task.startDate > todayIso;
}

export function promoteScheduledTasks(tasks: Task[], todayIso: string): Task[] {
 return tasks.map(t => !t.completed && t.startDate !== null && t.startDate <= todayIso && t.horizon !== "today" ? {...t, horizon: 'today'} : t)
}