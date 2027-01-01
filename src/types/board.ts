// types/board.ts
export type Horizon = "backlog" | "month" | "week" | "today";

export type ActiveHorizon = Exclude<Horizon, "backlog">;

export type Priority = "low" | "medium" | "high";

export type Duration = 15 | 30 | 60 | 120 | 240 | 360;

export interface Goal {
  id: string;
  title: string;
  color: string;
  targetHours: number | null;
  baseHours: number;
  description: string;
}

export interface Task {
  id: string;
  title: string;
  duration: Duration;
  priority: Priority;
  horizon: Horizon;
  completed: boolean;
  deadline: string | null; // YYYY-MM-DDs
  goalId: string | null;
  blockedById: string | null;
  notes: string;
  startDate: string | null;
}

export type HorizonBudgets = Record<ActiveHorizon, number>;

export interface BoardSnapshot {
  goals: Goal[];
  tasks: Task[];
  budgets: HorizonBudgets;
}

export function isHorizon(data: unknown): data is Horizon {
  if (typeof data !== "string") return false;

  const values = ["backlog", "month", "week", "today"];
  return values.includes(data);
}

export function isPriority(data: unknown): data is Priority {
  if (typeof data !== "string") return false;

  const values = ["low", "medium", "high"];
  return values.includes(data);
}

export function isDuration(data: unknown): data is Duration {
  if (typeof data !== "number" || Number.isNaN(data)) return false;

  const values = [15, 30, 60, 120, 240, 360];
  return values.includes(data);
}

export function isActiveHorizon(data: unknown): data is ActiveHorizon {
  if (typeof data !== "string") return false;

  const values = ["month", "week", "today"];
  return values.includes(data);
}

export function isHorizonBudgets(data: unknown): data is HorizonBudgets {
  if (typeof data !== "object" || data === null) return false;

  const obj = data as Record<string, unknown>;
  const keys = ["month", "week", "today"];
  return keys.every(
    (k) => typeof obj[k] === "number" && Number.isFinite(obj[k]),
  );
}

export function isTask(data: unknown): data is Task {
  if (typeof data !== "object" || data === null) return false;

  const obj = data as Record<string, unknown>;
  return (
    typeof obj.id === "string" &&
    typeof obj.title === "string" &&
    typeof obj.completed === "boolean" &&
    typeof obj.notes === "string" &&
    (typeof obj.deadline === "string" || obj.deadline === null) &&
    (typeof obj.goalId === "string" || obj.goalId === null) &&
    (typeof obj.blockedById === "string" || obj.blockedById === null) &&
    isDuration(obj.duration) &&
    isHorizon(obj.horizon) &&
    isPriority(obj.priority) &&
    (typeof obj.startDate === "string" || obj.startDate === null || obj.startDate === undefined)
  );
}

export function isGoal(data: unknown): data is Goal {
  if (typeof data !== "object" || data === null) return false;

  const obj = data as Record<string, unknown>;
  return (
    typeof obj.id === "string" &&
    typeof obj.title === "string" &&
    typeof obj.color === "string" &&
    typeof obj.baseHours === "number" &&
    (typeof obj.targetHours === "number" || obj.targetHours === null) &&
    typeof obj.description === "string"
  );
}

export function isBoardSnapshot(data: unknown): data is BoardSnapshot {
  if (typeof data !== "object" || data === null) return false;

  const obj = data as Record<string, unknown>;

  const hasGoalsArray =
    Array.isArray(obj.goals) && obj.goals.every((g) => isGoal(g));
  const hasTasksArray =
    Array.isArray(obj.tasks) && obj.tasks.every((t) => isTask(t));
  const hasBudgets = isHorizonBudgets(obj.budgets);

  return hasGoalsArray && hasTasksArray && hasBudgets;
}
