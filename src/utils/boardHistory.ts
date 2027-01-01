import type {
  ActiveHorizon,
  BoardSnapshot,
  Goal,
  Horizon,
  Task,
} from "../types/board";
import { autoPlanHorizon } from "./autoPlanHorizon";
import { hasCycle } from "./hasCycle";
import { splitTaskIntoSteps } from "./splitTaskIntoSteps";
import { isTaskLockedByDate } from "./taskSchedule";

export const MAX_HISTORY = 20;

export type BoardAction =
  | { type: "CHANGE_BUDGET"; horizon: ActiveHorizon; minutes: number }
  | { type: "MOVE_TASK_HORIZON"; id: string; target: Horizon }
  | { type: "TOGGLE_TASK_COMPLETED"; id: string; todayIso: string }
  | { type: "DELETE_TASK"; id: string }
  | {
      type: "UPSERT_TASK";
      input: Omit<Task, "id" | "completed"> & { id?: string };
    }
  | { type: "SPLIT_TASK"; id: string }
  | {
      type: "AUTO_PLAN";
      activeHorizon: ActiveHorizon;
      todayIso: string;
      goalId: string | null;
    }
  | { type: "UPSERT_GOAL"; input: Omit<Goal, "id"> & { id?: string } }
  | { type: "DELETE_GOAL"; id: string };

export function assertNever(value: never): never {
  throw new Error(`Unhandled action: ${JSON.stringify(value)}`);
}

export function applyBoardAction(
  snapshot: BoardSnapshot,
  action: BoardAction,
): BoardSnapshot {
  switch (action.type) {
    case "CHANGE_BUDGET":
      return {
        ...snapshot,
        budgets: {
          ...snapshot.budgets,
          [action.horizon]: action.minutes,
        },
      };
    case "MOVE_TASK_HORIZON":
      return {
        ...snapshot,
        tasks: snapshot.tasks.map((t) =>
          t.id === action.id ? { ...t, horizon: action.target } : t,
        ),
      };
    case "TOGGLE_TASK_COMPLETED": {
      const task = snapshot.tasks.find((t) => t.id === action.id);
      if (!task) return snapshot;

      if (task.blockedById !== null) {
        const blocker = snapshot.tasks.find((t) => t.id === task?.blockedById);
        if (blocker && !blocker.completed) return snapshot;
      }

      if (isTaskLockedByDate(task, action.todayIso)) {
        return snapshot;
      }

      return {
        ...snapshot,
        tasks: snapshot.tasks.map((t) =>
          t.id === action.id ? { ...t, completed: !t.completed } : t,
        ),
      };
    }

    case "DELETE_TASK":
      return {
        ...snapshot,
        tasks: snapshot.tasks
          .map((t) =>
            t.blockedById === action.id ? { ...t, blockedById: null } : t,
          )
          .filter((t) => t.id !== action.id),
      };
    case "UPSERT_TASK": {
      const exist = snapshot.tasks.find((t) => t.id === action.input.id);

      if (action.input.id && exist) {
        if (
          hasCycle(snapshot.tasks, action.input.id, action.input.blockedById)
        ) {
          return snapshot;
        }
        return {
          ...snapshot,
          tasks: snapshot.tasks.map((t) =>
            t.id === action.input.id
              ? { ...action.input, id: t.id, completed: exist.completed }
              : t,
          ),
        };
      } else {
        return {
          ...snapshot,
          tasks: [
            ...snapshot.tasks,
            { ...action.input, id: crypto.randomUUID(), completed: false },
          ],
        };
      }
    }

    case "SPLIT_TASK": {
      const task = snapshot.tasks.find((t) => t.id === action.id);
      if (!task) return snapshot;
      const steps = splitTaskIntoSteps(task);
      if (steps.length <= 1) return snapshot;

      return {
        ...snapshot,
        tasks: [
          ...snapshot.tasks.flatMap((t) => {
            if (t.blockedById === action.id)
              return [{ ...t, blockedById: steps[steps.length - 1].id }];
            if (t.id === action.id) return steps;
            return [t];
          }),
        ],
      };
    }
    case "AUTO_PLAN": {
      const nextTasks = autoPlanHorizon(
        snapshot.tasks,
        action.activeHorizon,
        snapshot.budgets,
        action.todayIso,
        action.goalId,
      );
      if (nextTasks === snapshot.tasks) return snapshot;
      return { ...snapshot, tasks: nextTasks };
    }
    case "UPSERT_GOAL": {
      const exist = snapshot.goals.find((g) => g.id === action.input.id);

      if (action.input.id && exist) {
        return {
          ...snapshot,
          goals: snapshot.goals.map((g) =>
            g.id === action.input.id ? { ...action.input, id: g.id } : g,
          ),
        };
      } else {
        return {
          ...snapshot,
          goals: [
            ...snapshot.goals,
            { ...action.input, id: crypto.randomUUID() },
          ],
        };
      }
    }
    case "DELETE_GOAL": {
      return {
        ...snapshot,
        goals: snapshot.goals.filter((g) => g.id !== action.id),
        tasks: snapshot.tasks.map(t => t.goalId === action.id ? {...t, goalId: null} : t)
      };
    }

    default:
      return assertNever(action);
  }
}

export function cloneSnapshot(snapshot: BoardSnapshot): BoardSnapshot {
  return structuredClone(snapshot);
}
