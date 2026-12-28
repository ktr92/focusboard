import type {
  Task,
  ActiveHorizon,
  HorizonBudgets,
  Priority,
} from "../types/board";
import {
  ABOVE_HORIZONS,
  getHorizonUsedMinutes,
  INCLUDED_HORIZONS,
} from "./horizonStats";
import { isTaskLockedByDate } from "./taskSchedule";

export function autoPlanHorizon(
  tasks: Task[],
  activeHorizon: ActiveHorizon,
  budgets: HorizonBudgets,
  todayIso: string,
  goalId?: string | null,
): Task[] {
  const used = getHorizonUsedMinutes(tasks, activeHorizon);
  let remaining = budgets[activeHorizon] - used;
  if (remaining <= 0) return tasks;

  const selectedIds = new Set<string>()

  const filteredTasks = tasks.filter((t) => {
    const blocked = t.blockedById
      ? tasks.find((ts) => ts.id === t.blockedById)
      : null;

    return (
      !t.completed &&
      ABOVE_HORIZONS[activeHorizon].includes(t.horizon) &&
      (goalId ? t.goalId === goalId : true) &&
      !isTaskLockedByDate(t, todayIso) &&
      (blocked
        ? blocked?.completed ||
          INCLUDED_HORIZONS[activeHorizon].includes(blocked.horizon)
        : true)
    );
  });

  const PRIORITY_WEIGHT: Record<Priority, number> = {
    high: 3,
    medium: 2,
    low: 1,
  };

  filteredTasks.sort((a, b) => {
    const priorityDiff =
      PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
    if (priorityDiff !== 0) return priorityDiff;

    if (a.deadline !== b.deadline) {
      if (a.deadline === null) return 1;
      if (b.deadline === null) return -1;
      return a.deadline.localeCompare(b.deadline);
    }

    return a.duration - b.duration;
  });

  filteredTasks.forEach((task) => {
    if (task.duration <= remaining) {
      selectedIds.add(task.id);
      remaining -= task.duration;
    }
  });

  return tasks.map((t) =>
    selectedIds.has(t.id) ? { ...t, horizon: activeHorizon } : t,
  );
}
