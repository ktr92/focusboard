import { describe, it, expect } from "vitest";
import type { Task } from "../types/board";
import {
  getTodayIso,
  isTaskLockedByDate,
  promoteScheduledTasks,
} from "./taskSchedule";

describe("isTaskLockedByDate", () => {
  it("isTaskLockedByDate: возвращает false при startDate === null или startDate <= todayIso, и true при startDate > todayIso", () => {
    const tasks: Task[] = [
      {
        id: "t1",
        title: "Короткая задача",
        duration: 120,
        horizon: "today",
        priority: "medium",
        goalId: null,
        deadline: null,
        startDate: "2027-12-28",
        blockedById: null,
        notes: "",
        completed: false,
      },
    ];
    const todayIso = getTodayIso();
    expect(isTaskLockedByDate(tasks[0], todayIso)).toBe(true);

    tasks[0].startDate = null;
    expect(isTaskLockedByDate(tasks[0], todayIso)).toBe(false);

    tasks[0].startDate = todayIso;
    expect(isTaskLockedByDate(tasks[0], todayIso)).toBe(false);
  });
});
describe("promoteScheduledTasks", () => {
  it("переносит невыполненную задачу из 'week' / 'month' / 'backlog' в 'today', когда startDate <= todayIso, но не трогает уже выполненные задачи (completed: true) и задачи с будущей датой.", () => {
    const todayIso = getTodayIso();

    const tasks: Task[] = [
      {
        id: "t1",
        title: "Короткая задача",
        duration: 120,
        horizon: "week",
        priority: "medium",
        goalId: null,
        deadline: null,
        startDate: todayIso,
        blockedById: null,
        notes: "",
        completed: false,
      },
      {
        id: "t1",
        title: "Короткая задача",
        duration: 120,
        horizon: "week",
        priority: "medium",
        goalId: null,
        deadline: null,
        startDate: todayIso,
        blockedById: null,
        notes: "",
        completed: true,
      },
      {
        id: "t1",
        title: "Короткая задача",
        duration: 120,
        horizon: "week",
        priority: "medium",
        goalId: null,
        deadline: null,
        startDate: "2027-12-20",
        blockedById: null,
        notes: "",
        completed: false,
      },
    ];

    const result = promoteScheduledTasks(tasks, todayIso);
    expect(result[0].horizon).toBe('today');
    expect(result[1].horizon).toBe('week');
    expect(result[2].horizon).toBe('week');
  });
});
