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
export interface BoardState {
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
export const useBoardStore = create<BoardState>((set, get) => {
  const data = storage.load() ?? INITIAL_BOARD_SNAPSHOT;

  return {
    budgets: data.budgets,
    goals: data.goals,
    tasks: promoteScheduledTasks(data.tasks, getTodayIso()),
    currentHorizon: "today",
    currentGoalId: null,
    isTaskModalOpen: false,
    editingTaskId: null,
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
