import { create } from "zustand";
import type {
  ActiveHorizon,
  BoardSnapshot,
  Goal,
  Horizon,
  HorizonBudgets,
  Task,
} from "../types/board";
import { INITIAL_BOARD_SNAPSHOT } from "../data/mockBoard";
import { promoteScheduledTasks, getTodayIso } from "../utils/taskSchedule";
import { createLocalStorageAdapter } from "../storage/localStorageAdapter";
import {
  applyBoardAction,
  cloneSnapshot,
  MAX_HISTORY,
  type BoardAction,
} from "../utils/boardHistory";
import { createSupabaseAdapter } from "../storage/supabaseAdapter";
export interface BoardState {
  userId: string | null;
  userEmail: string | null;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  setUserSession: (
    user: { id: string; email: string | null } | null,
  ) => Promise<void>;

  budgets: HorizonBudgets;
  goals: Goal[];
  tasks: Task[];
  currentHorizon: ActiveHorizon;
  currentGoalId: string | null;
  editingTaskId: string | null;
  past: BoardSnapshot[];
  future: BoardSnapshot[];
  dispatch: (action: BoardAction) => void;
  undo: () => void;
  redo: () => void;

  isTaskModalOpen: boolean;
  isGoalModalOpen: boolean
  editingGoalId: string | null;
  moveTaskHorizon: (id: string, target: Horizon) => void;
  changeCurrentHorizon: (horizonId: ActiveHorizon) => void;
  changeCurrentGoalId: (goalId: string | null) => void;
  onChangeBudget: (horizon: ActiveHorizon, minutes: number) => void;
  toggleTaskCompleted: (id: string) => void;
  deleteTask: (id: string) => void;
  openEditTaskModal: (id: string) => void;
  openEditGoalModal: (id: string) => void;
  openCreateTaskModal: () => void;
  openCreateGoalModal: () => void;
  closeTaskModal: () => void;
  closeGoalModal: () => void;
  upsertTask: (task: Omit<Task, "id" | "completed"> & { id?: string }) => void;
  splitTask: (id: string) => void;
  autoPlan: () => void;
  upsertGoal: (goal: Omit<Goal, "id"> & { id?: string }) => void;
  deleteGoal: (id: string) => void;
}
const localStore = createLocalStorageAdapter();
const remoteStore = createSupabaseAdapter();
export const useBoardStore = create<BoardState>((set, get) => {
  const data = localStore.load() ?? INITIAL_BOARD_SNAPSHOT;

  return {
    userId: null,
    userEmail: null,
    isAuthModalOpen: false,

    budgets: data.budgets,
    goals: data.goals,
    tasks: promoteScheduledTasks(data.tasks, getTodayIso()),
    currentHorizon: "today",
    currentGoalId: null,
    isTaskModalOpen: false,
    editingTaskId: null,
    isGoalModalOpen: false,
    editingGoalId: null,
    past: [],
    future: [],
    dispatch: (action: BoardAction) => {
      set((state) => {
        const current: BoardSnapshot = {
          budgets: state.budgets,
          goals: state.goals,
          tasks: state.tasks,
        };
        const next = applyBoardAction(current, action);
        if (next === current) return {};
        return {
          budgets: next.budgets,
          goals: next.goals,
          tasks: next.tasks,
          past: [
            ...state.past.slice(-(MAX_HISTORY - 1)),
            cloneSnapshot(current),
          ],
          future: [],
          ...(action.type === "UPSERT_TASK"
            ? { isTaskModalOpen: false, editingTaskId: null }
            : {}),
          ...(action.type === "DELETE_GOAL"
            ? { isGoalModalOpen: false, editingGoalId: null }
            : {}),
        };
      });
    },
    undo: () => {
      set((state) => {
        const current: BoardSnapshot = {
          budgets: state.budgets,
          goals: state.goals,
          tasks: state.tasks,
        };
        const prev = state.past[state.past.length - 1];

        if (!prev || prev === current) return {};
        return {
          budgets: prev.budgets,
          goals: prev.goals,
          tasks: prev.tasks,
          past: [...state.past.slice(0, state.past.length - 1)],
          future: [
            ...state.future.slice(-(MAX_HISTORY - 1)),
            cloneSnapshot(current),
          ],
        };
      });
    },
    redo: () => {
      set((state) => {
        const current: BoardSnapshot = {
          budgets: state.budgets,
          goals: state.goals,
          tasks: state.tasks,
        };
        const next = state.future[state.future.length - 1];

        if (!next || next === current) return {};

        return {
          budgets: next.budgets,
          goals: next.goals,
          tasks: next.tasks,
          past: [
            ...state.past.slice(-(MAX_HISTORY - 1)),
            cloneSnapshot(current),
          ],
          future: [...state.future.slice(0, state.future.length - 1)],
        };
      });
    },
    onChangeBudget: (horizon: ActiveHorizon, minutes: number) =>
      get().dispatch({ type: "CHANGE_BUDGET", horizon, minutes }),
    moveTaskHorizon: (id: string, target: Horizon) =>
      get().dispatch({ type: "MOVE_TASK_HORIZON", id, target }),
    toggleTaskCompleted: (id: string) =>
      get().dispatch({
        type: "TOGGLE_TASK_COMPLETED",
        id,
        todayIso: getTodayIso(),
      }),
    deleteTask: (id: string) => get().dispatch({ type: "DELETE_TASK", id }),
    splitTask: (id: string) => get().dispatch({ type: "SPLIT_TASK", id }),
    autoPlan: () =>
      get().dispatch({
        type: "AUTO_PLAN",
        activeHorizon: get().currentHorizon,
        todayIso: getTodayIso(),
        goalId: get().currentGoalId,
      }),
    upsertTask: (input: Omit<Task, "id" | "completed"> & { id?: string }) =>
      get().dispatch({ type: "UPSERT_TASK", input }),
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

    setUserSession: async (
      user: { id: string; email: string | null } | null,
    ) => {
      if (user === null) {
        set(() => {
          localStore.save({
            tasks: INITIAL_BOARD_SNAPSHOT.tasks,
            goals: INITIAL_BOARD_SNAPSHOT.goals,
            budgets: INITIAL_BOARD_SNAPSHOT.budgets,
          });

          return {
            userId: null,
            userEmail: null,
            past: [],
            future: [],
            tasks: INITIAL_BOARD_SNAPSHOT.tasks,
            goals: INITIAL_BOARD_SNAPSHOT.goals,
            budgets: INITIAL_BOARD_SNAPSHOT.budgets,
          };
        });

        return;
      }

      const remote = await remoteStore.loadSnapshot(user.id);

      if (remote !== null) {
        localStore.save(remote);
        set(() => {
          return {
            userId: user.id,
            userEmail: user.email,
            tasks: promoteScheduledTasks(remote.tasks, getTodayIso()),
            goals: remote.goals,
            budgets: remote.budgets,
            past: [],
            future: [],
          };
        });
      } else {
        const currentSnapshot: BoardSnapshot = {
          budgets: get().budgets,
          goals: get().goals,
          tasks: get().tasks,
        };

        await remoteStore.saveSnapshot(user.id, currentSnapshot);
        localStore.save(currentSnapshot);

        set(() => {
          return {
            userId: user.id,
            userEmail: user.email,
          };
        });
      }
    },
    openAuthModal: () => {
      set(() => {
        return {
          isAuthModalOpen: true,
        };
      });
    },
    closeAuthModal: () => {
      set(() => {
        return {
          isAuthModalOpen: false,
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
    openCreateGoalModal: () => {
      set(() => {
        return {
          isGoalModalOpen: true,
          editingGoalId: null,
        };
      });
    },
    closeGoalModal: () => {
      set(() => {
        return {
          isGoalModalOpen: false,
          editingGoalId: null,
        };
      });
    },
    openEditGoalModal: (id: string) => {
      set(() => {
        return {
          editingGoalId: id,
          isGoalModalOpen: true,
        };
      });
    },
    upsertGoal: (goal: Omit<Goal, "id"> & { id?: string }) =>
      get().dispatch({ type: "UPSERT_GOAL", input: goal }),
    deleteGoal: (id: string) => 
      get().dispatch({ type: "DELETE_GOAL", id: id }),
  };
});

let lastSyncedShapshot: BoardSnapshot | null = null;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let isRollingBack = false;

useBoardStore.subscribe((state, prevState) => {
  if (
    state.budgets !== prevState.budgets ||
    state.goals !== prevState.goals ||
    state.tasks !== prevState.tasks
  ) {
    const nextSnapshot = {
      budgets: state.budgets,
      goals: state.goals,
      tasks: state.tasks,
    };
    localStore.save(nextSnapshot);

    if (isRollingBack) {
      isRollingBack = false;
      return;
    }

    if (!state.userId) return;
    const userId = state.userId;

    if (!lastSyncedShapshot) {
      lastSyncedShapshot = {
        budgets: prevState.budgets,
        goals: prevState.goals,
        tasks: prevState.tasks,
      };
    }
    if (debounceTimer) clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {
      remoteStore
        .saveSnapshot(userId, nextSnapshot)
        .then(() => {
          lastSyncedShapshot = null;
        })
        .catch(() => {
          if (!lastSyncedShapshot) return;
          localStore.save(lastSyncedShapshot);

          isRollingBack = true;
          useBoardStore.setState(lastSyncedShapshot);
          lastSyncedShapshot = null;
        });
    }, 500);
  }
});
