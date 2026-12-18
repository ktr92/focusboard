import type { Goal, Task } from "../types/board";

export function hoursCompleted(goal: Goal, tasks: Task[]): number {
  const total = tasks.reduce(
    (acc, t) =>
      t.goalId === goal.id && t.completed ? acc + t.duration / 60 : acc,
    goal.baseHours,
  );
  return Math.round(total * 10) / 10;
}

export function percentCompleted(goal: Goal, tasks: Task[]): number {
  const total = goal.targetHours
    ? (hoursCompleted(goal, tasks) / goal.targetHours) * 100
    : 100;
  return Math.min(100, Math.round(total * 10) / 10);
}
