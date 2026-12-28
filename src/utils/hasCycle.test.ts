import { describe, it, expect } from "vitest";
import type { Task } from "../types/board";
import { hasCycle } from "./hasCycle";

describe("hasCycle", () => {
  it("Возвращает false, если blockerId === null.", () => {
    const tasks: Task[] = [
      {
        id: "t1",
        title: "Короткая задача",
        duration: 120,
        horizon: "today",
        priority: "medium",
        goalId: null,
        deadline: null,
        startDate: null,
        blockedById: null,
        notes: "",
        completed: false,
      },
    ];

    const result = hasCycle(tasks, tasks[0].id, null);
    expect(result).toBe(false);
  });
  it("Возвращает true при попытке заблокировать задачу самой собой (taskId === blockerId).", () => {
    const tasks: Task[] = [
      {
        id: "t1",
        title: "Короткая задача",
        duration: 120,
        horizon: "today",
        priority: "medium",
        goalId: null,
        deadline: null,
        startDate: null,
        blockedById: null,
        notes: "",
        completed: false,
      },
    ];

    const result = hasCycle(tasks, tasks[0].id, tasks[0].id);
    expect(result).toBe(true);
  });
  it("Возвращает true на прямой цикл (A ждёт B, пытаемся сделать так, чтобы B ждала A).", () => {
    const tasks: Task[] = [
      {
        id: "t1",
        title: "Короткая задача",
        duration: 120,
        horizon: "today",
        priority: "medium",
        goalId: null,
        deadline: null,
        startDate: null,
        blockedById: "t2",
        notes: "",
        completed: false,
      },
      {
        id: "t2",
        title: "Короткая задача",
        duration: 120,
        horizon: "today",
        priority: "medium",
        goalId: null,
        deadline: null,
        startDate: null,
        blockedById: 't3',
        notes: "",
        completed: false,
      },
      {
        id: "t3",
        title: "Короткая задача",
        duration: 120,
        horizon: "today",
        priority: "medium",
        goalId: null,
        deadline: null,
        startDate: null,
        blockedById: null,
        notes: "",
        completed: false,
      },
    ];

    const result = hasCycle(tasks, tasks[2].id, tasks[0].id);
    expect(result).toBe(true);
  });
  it("Возвращает false для валидной цепочки без циклов.", () => {
    const tasks: Task[] = [
      {
        id: "t1",
        title: "Короткая задача",
        duration: 120,
        horizon: "today",
        priority: "medium",
        goalId: null,
        deadline: null,
        startDate: null,
        blockedById: "t2",
        notes: "",
        completed: false,
      },
      {
        id: "t2",
        title: "Короткая задача",
        duration: 120,
        horizon: "today",
        priority: "medium",
        goalId: null,
        deadline: null,
        startDate: null,
        blockedById: null,
        notes: "",
        completed: false,
      },
      {
        id: "t3",
        title: "Короткая задача",
        duration: 120,
        horizon: "today",
        priority: "medium",
        goalId: null,
        deadline: null,
        startDate: null,
        blockedById: null,
        notes: "",
        completed: false,
      },
    ];

    const result = hasCycle(tasks, tasks[2].id, tasks[0].id);
    expect(result).toBe(false);
  });
});
