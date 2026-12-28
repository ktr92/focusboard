import { create } from "zustand";
import type {
  ActiveHorizon,
  Goal,
  Horizon,
  HorizonBudgets,
  Task,
} from "../types/board";
import { INITIAL_BOARD_SNAPSHOT } from "../data/mockBoard";
import {
  promoteScheduledTasks,
  getTodayIso,
  isTaskLockedByDate,
} from "../utils/taskSchedule";
import { hasCycle } from "../utils/hasCycle";
import { createLocalStorageAdapter } from "../storage/localStorageAdapter";
import { splitTaskIntoSteps } from "../utils/splitTaskIntoSteps";
import { autoPlanHorizon } from "../utils/autoPlanHorizon";
export interface BoardState {
  budgets: HorizonBudgets;
  goals: Goal[];
  tasks: Task[];
  currentHorizon: ActiveHorizon;
  currentGoalId: string | null;
  editingTaskId: string | null;

  isTaskModalOpen: boolean;
  moveTaskHorizon: (id: string, target: Horizon) => void;
  changeCurrentHorizon: (horizonId: ActiveHorizon) => void;
  changeCurrentGoalId: (goalId: string | null) => void;
  onChangeBudget: (horizon: ActiveHorizon, minutes: number) => void;
  toggleTaskCompleted: (id: string) => void;
  deleteTask: (id: string) => void;
  openEditTaskModal: (id: string) => void;
  openCreateTaskModal: () => void;
  closeTaskModal: () => void;
  upsertTask: (task: Omit<Task, "id" | "completed"> & { id?: string }) => void;
  splitTask: (id: string) => void;
  autoPlan: () => void;
}
const storage = createLocalStorageAdapter();
export const useBoardStore = create<BoardState>((set) => {
  const data = storage.load() ?? INITIAL_BOARD_SNAPSHOT;

  return {
    budgets: data.budgets,
    goals: data.goals,
    tasks: promoteScheduledTasks(data.tasks, getTodayIso()),
    currentHorizon: "today",
    currentGoalId: null,
    isTaskModalOpen: false,
    editingTaskId: null,
    changeCurrentHorizon: (horizonId: ActiveHorizon) => {
      set(() => {
        return {
          currentHorizon: horizonId,
        };
      });
    },
    changeCurrentGoalId: (goalId: string | null) => {
      set(() => {
        return {
          currentGoalId: goalId,
        };
      });
    },
    onChangeBudget: (horizon: ActiveHorizon, minutes: number) => {
      set((state) => {
        return {
          budgets: { ...state.budgets, [horizon]: minutes },
        };
      });
    },
    moveTaskHorizon: (id: string, target: Horizon) => {
      set((state) => {
        return {
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, horizon: target } : t,
          ),
        };
      });
    },
    toggleTaskCompleted: (id: string) => {
      set((state) => {
        const task = state.tasks.find((t) => t.id === id);
        if (!task) return {};

        if (task.blockedById !== null) {
          const blocker = state.tasks.find((t) => t.id === task?.blockedById);
          if (blocker && !blocker.completed) return {};
        }

        if (isTaskLockedByDate(task, getTodayIso())) {
          return {};
        }

        return {
          tasks: state.tasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t,
          ),
        };
      });
    },
    deleteTask: (id: string) => {
      set((state) => {
        return {
          tasks: state.tasks
            .map((t) =>
              t.blockedById === id ? { ...t, blockedById: null } : t,
            )
            .filter((t) => t.id !== id),
        };
      });
    },
    openCreateTaskModal: () => {
      set(() => {
        return {
          isTaskModalOpen: true,
          editingTaskId: null,
        };
      });
    },
    closeTaskModal: () => {
      set(() => {
        return {
          isTaskModalOpen: false,
          editingTaskId: null,
        };
      });
    },
    openEditTaskModal: (id: string) => {
      set(() => {
        return {
          editingTaskId: id,
          isTaskModalOpen: true,
        };
      });
    },
    upsertTask: (input: Omit<Task, "id" | "completed"> & { id?: string }) => {
      set((state) => {
        const exist = state.tasks.find((t) => t.id === input.id);

        if (input.id && exist) {
          if (hasCycle(state.tasks, input.id, input.blockedById)) {
            return {};
          }
          return {
            tasks: state.tasks.map((t) =>
              t.id === input.id
                ? { ...input, id: t.id, completed: exist.completed }
                : t,
            ),
            isTaskModalOpen: false,
            editingTaskId: null,
          };
        } else {
          return {
            tasks: [
              ...state.tasks,
              { ...input, id: crypto.randomUUID(), completed: false },
            ],
            isTaskModalOpen: false,
            editingTaskId: null,
          };
        }
      });
    },
    splitTask: (id: string) => {
      set((state) => {
        const task = state.tasks.find((t) => t.id === id);
        if (!task) return {};
        const steps = splitTaskIntoSteps(task);
        if (steps.length <= 1) return {};

        return {
          tasks: [
            ...state.tasks.flatMap((t) => {
              if (t.blockedById === id)
                return [{ ...t, blockedById: steps[steps.length - 1].id }];
              if (t.id === id) return steps;
              return [t];
            }),
          ],
        };
      });
    },
    autoPlan: () => {
      set((state) => ({
        tasks: autoPlanHorizon(
          state.tasks,
          state.currentHorizon,
          state.budgets,
          getTodayIso(),
          state.currentGoalId,
        ),
      }));
    },
  };
});

useBoardStore.subscribe((state, prevState) => {
  if (
    state.budgets !== prevState.budgets ||
    state.goals !== prevState.goals ||
    state.tasks !== prevState.tasks
  ) {
    storage.save({
      budgets: state.budgets,
      goals: state.goals,
      tasks: state.tasks,
    });
  }
});
