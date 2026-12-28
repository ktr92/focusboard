import { describe, it, expect } from "vitest";
import { autoPlanHorizon } from "./autoPlanHorizon";
import type { HorizonBudgets, Task } from "../types/board";

const BUDGETS: HorizonBudgets = {
  today: 180, // 3 часа
  week: 600,
  month: 2400,
};

const TODAY = "2026-12-28";

function makeTask(overrides: Partial<Task> & { id: string }): Task {
  return {
    title: `Задача ${overrides.id}`,
    duration: 60,
    horizon: "week",
    priority: "medium",
    goalId: null,
    deadline: null,
    startDate: null,
    blockedById: null,
    notes: "",
    completed: false,
    ...overrides,
  };
}

describe("autoPlanHorizon", () => {
  it("выбирает задачи по приоритету и дедлайну в пределах свободного бюджета", () => {
    const tasks: Task[] = [
      makeTask({ id: "already-today", horizon: "today", duration: 60 }), // занято 60 из 180 (остаток 120)
      makeTask({ id: "low-prio", priority: "low", duration: 60 }),
      makeTask({ id: "high-late", priority: "high", deadline: "2026-12-31", duration: 60 }),
      makeTask({ id: "high-early", priority: "high", deadline: "2026-12-29", duration: 60 }),
      makeTask({ id: "med-overflow", priority: "medium", duration: 60 }), // уже не влезет
    ];

    const result = autoPlanHorizon(tasks, "today", BUDGETS, TODAY);
    const todayIds = result.filter((t) => t.horizon === "today").map((t) => t.id);

    expect(todayIds).toEqual(["already-today", "high-late", "high-early"]);
  });

  it("игнорирует выполненные задачи и задачи с будущим startDate", () => {
    const tasks: Task[] = [
      makeTask({ id: "done", completed: true, priority: "high", duration: 60 }),
      makeTask({ id: "future", startDate: "2026-12-30", priority: "high", duration: 60 }),
      makeTask({ id: "valid", priority: "low", duration: 60 }),
    ];

    const result = autoPlanHorizon(tasks, "today", BUDGETS, TODAY);

    expect(result.find((t) => t.id === "done")?.horizon).toBe("week");
    expect(result.find((t) => t.id === "future")?.horizon).toBe("week");
    expect(result.find((t) => t.id === "valid")?.horizon).toBe("today");
  });

  it("не берёт задачу, если её блокер не завершён и находится вне целевого плана", () => {
    const tasks: Task[] = [
      makeTask({ id: "blocker-in-backlog", horizon: "backlog", duration: 120 }),
      makeTask({ id: "blocked-task", blockedById: "blocker-in-backlog", priority: "high", duration: 60 }),
      makeTask({ id: "free-task", priority: "low", duration: 60 }),
    ];

    // Блокер на 120 мин не влезет после или заблокирован, но здесь у blocked-task приоритет high:
    // так как её блокер лежит в backlog (не в today и не completed), blocked-task пропускается
    const result = autoPlanHorizon(tasks, "today", { ...BUDGETS, today: 60 }, TODAY);

    expect(result.find((t) => t.id === "blocked-task")?.horizon).toBe("week");
    expect(result.find((t) => t.id === "free-task")?.horizon).toBe("today");
  });

  it("фильтрует кандидатов по goalId, если выбрана конкретная цель", () => {
    const tasks: Task[] = [
      makeTask({ id: "goal-a", goalId: "g1", priority: "low", duration: 60 }),
      makeTask({ id: "goal-b", goalId: "g2", priority: "high", duration: 60 }),
    ];

    const result = autoPlanHorizon(tasks, "today", BUDGETS, TODAY, "g1");

    expect(result.find((t) => t.id === "goal-a")?.horizon).toBe("today");
    expect(result.find((t) => t.id === "goal-b")?.horizon).toBe("week");
  });

  it("ничего не меняет, если бюджет горизонта уже исчерпан", () => {
    const tasks: Task[] = [
      makeTask({ id: "t1", horizon: "today", duration: 240 }),
      makeTask({ id: "t2", horizon: "week", duration: 60, priority: "high" }),
    ];

    const result = autoPlanHorizon(tasks, "today", BUDGETS, TODAY);

    expect(result).toBe(tasks);
  });
});
