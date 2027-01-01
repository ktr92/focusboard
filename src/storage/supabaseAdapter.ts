import {
  isBoardSnapshot,
  isGoal,
  isTask,
  type BoardSnapshot,
  type Task,
} from "../types/board";
import type { SupabaseAdapter } from "./storageAdapter";
import type { ActiveHorizon, Goal } from "./../types/board";
import { supabase } from "../lib/supabaseClient";

export type GoalRow = Omit<Goal, "targetHours" | "baseHours"> & {
  target_hours: number | null;
  base_hours: number;
  user_id: string;
};
export type TaskRow = Omit<Task, "goalId" | "startDate" | "blockedById"> & {
  goal_id: string | null;
  blocked_by_id: string | null;
  start_date: string | null;
  user_id: string;
};
export type BudgetRow = Record<ActiveHorizon, number> & {
  user_id: string;
};

export function rowToTask(row: TaskRow): Task | null {
  const candidate: Task = {
    id: row.id,
    title: row.title,
    duration: row.duration,
    horizon: row.horizon,
    priority: row.priority,
    goalId: row.goal_id,
    deadline: row.deadline,
    startDate: row.start_date,
    blockedById: row.blocked_by_id,
    notes: row.notes,
    completed: row.completed,
  };

  return isTask(candidate) ? candidate : null;
}

export function taskToRow(task: Task, userId: string): TaskRow {
  return {
    id: task.id,
    user_id: userId,
    goal_id: task.goalId,
    blocked_by_id: task.blockedById,
    title: task.title,
    duration: task.duration,
    horizon: task.horizon,
    priority: task.priority,
    deadline: task.deadline,
    start_date: task.startDate,
    notes: task.notes,
    completed: task.completed,
  };
}
export function rowToGoal(row: GoalRow): Goal | null {
  const candidate: Goal = {
    id: row.id,
    title: row.title,
    color: row.color,
    targetHours: row.target_hours,
    baseHours: row.base_hours,
    description: row.description ?? "",
  };

  return isGoal(candidate) ? candidate : null;
}

export function goalToRow(goal: Goal, userId: string): GoalRow {
  return {
    id: goal.id,
    user_id: userId,
    title: goal.title,
    color: goal.color,
    target_hours: goal.targetHours,
    base_hours: goal.baseHours,
    description: goal.description
  };
}

export function createSupabaseAdapter(): SupabaseAdapter {
  return {
    loadSnapshot: async (userId: string) => {
      try {
        const [
          { data: goals, error: goalsError },
          { data: tasks, error: tasksError },
          { data: horizon_budgets, error: budgetsError },
        ] = await Promise.all([
          supabase.from("goals").select("*").eq("user_id", userId),
          supabase.from("tasks").select("*").eq("user_id", userId),
          supabase
            .from("horizon_budgets")
            .select("*")
            .eq("user_id", userId)
            .maybeSingle(),
        ]);

        if (goalsError || tasksError || budgetsError) {
          throw new Error("laoding error");
        }

        const snapshot = {
          goals: goals?.map((g) => rowToGoal(g)).filter((g) => g !== null),
          tasks: tasks?.map((t) => rowToTask(t)).filter((t) => t !== null),
          budgets: horizon_budgets
            ? {
                today: horizon_budgets.today,
                week: horizon_budgets.week,
                month: horizon_budgets.month,
              }
            : { today: 240, week: 1200, month: 4800 },
        };

        if (!goals?.length && !tasks?.length && !horizon_budgets) return null;

        return isBoardSnapshot(snapshot) ? snapshot : null;
      } catch {
        return null;
      }
    },
    saveSnapshot: async (userId: string, snapshot: BoardSnapshot) => {
      const { error: goalsError } = await supabase
        .from("goals")
        .upsert(snapshot.goals.map((g) => goalToRow(g, userId)));
      const { error: tasksError } = await supabase
        .from("tasks")
        .upsert(snapshot.tasks.map((t) => taskToRow(t, userId)));

      if (snapshot.tasks.length > 0) {
        await supabase
          .from("tasks")
          .delete()
          .eq("user_id", userId)
          .not("id", "in", `(${snapshot.tasks.map((t) => t.id).join(",")})`);
      } else {
        await supabase.from("tasks").delete().eq("user_id", userId);
      }

      if (snapshot.goals.length > 0) {
        await supabase
          .from("goals")
          .delete()
          .eq("user_id", userId)
          .not("id", "in", `(${snapshot.goals.map((g) => g.id).join(",")})`);
      } else {
        await supabase.from("goals").delete().eq("user_id", userId);
      }

      const { error: horizon_budgetsError } = await supabase
        .from("horizon_budgets")
        .upsert({ ...snapshot.budgets, user_id: userId });

      if (goalsError || tasksError || horizon_budgetsError) {
        throw new Error(goalsError?.message ?? tasksError?.message ?? horizon_budgetsError?.message ?? "Sync failed");
      }
    },
  };
}
