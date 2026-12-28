import { describe, it, expect } from "vitest";
import { splitTaskIntoSteps } from "./splitTaskIntoSteps";
import type { Task } from "../types/board";

describe("splitTaskIntoSteps", () => {
  it("не разбивает задачу короче 240 минут", () => {
    const task: Task = {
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
    };

    const result = splitTaskIntoSteps(task);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(task);
  });
  it("Задача на 240 мин разбивается на 2 шага по 120 мин (шаг 1/2, шаг 2/2)", () => {
    const task: Task = {
      id: "t1",
      title: "Короткая задача",
      duration: 240,
      horizon: "today",
      priority: "medium",
      goalId: null,
      deadline: null,
      startDate: null,
      blockedById: null,
      notes: "",
      completed: false,
    };

    const result = splitTaskIntoSteps(task);
    expect(result).toHaveLength(2);
    expect(result[0].duration).toEqual(120);
    expect(result[1].duration).toEqual(120);
  });
  it("Задача на 360 мин разбивается на 3 шага по 120 мин.", () => {
    const task: Task = {
      id: "t1",
      title: "Короткая задача",
      duration: 360,
      horizon: "today",
      priority: "medium",
      goalId: null,
      deadline: null,
      startDate: null,
      blockedById: null,
      notes: "",
      completed: false,
    };

    const result = splitTaskIntoSteps(task);
    expect(result).toHaveLength(3);
    expect(result[0].duration).toEqual(120);
    expect(result[1].duration).toEqual(120);
    expect(result[2].duration).toEqual(120);
  });
  it("Первый шаг наследует blockedById исходной задачи, а каждый следующий ссылается на id предыдущего шага.", () => {
    const task: Task = {
      id: "t1",
      title: "Короткая задача",
      duration: 360,
      horizon: "today",
      priority: "medium",
      goalId: null,
      deadline: null,
      startDate: null,
      blockedById: "blocker-0",
      notes: "",
      completed: false,
    };

    const result = splitTaskIntoSteps(task);
    expect(result).toHaveLength(3);
    expect(result[0].blockedById).toEqual(task.blockedById);
    expect(result[1].blockedById).toEqual(result[0].id);
    expect(result[2].blockedById).toEqual(result[1].id);
  });
});
