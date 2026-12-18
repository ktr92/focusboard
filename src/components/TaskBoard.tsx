import { useBoardStore } from "../store/useBoardStore";
import type { ActiveHorizon, Task } from "../types/board";
import { ABOVE_HORIZONS, INCLUDED_HORIZONS } from "../utils/horizonStats";
import { TaskColumn } from "./TaskColumn";

export function TaskBoard() {
  const currentHorizon = useBoardStore((state) => state.currentHorizon);
  const currentGoalId = useBoardStore((state) => state.currentGoalId);

   const tasks = useBoardStore((state) => state.tasks)
    const goals = useBoardStore((state) => state.goals)

  const completed = tasks.filter(
    (t) =>
      t.completed === true &&
      (currentGoalId ? t.goalId === currentGoalId : true),
  );
  const current = tasks.filter(
    (t) =>
      INCLUDED_HORIZONS[currentHorizon].includes(t.horizon) &&
      !t.completed &&
      (currentGoalId ? t.goalId === currentGoalId : true),
  );
  const backlog = tasks.filter(
    (t) =>
      ABOVE_HORIZONS[currentHorizon].includes(t.horizon) &&
      !t.completed &&
      (currentGoalId ? t.goalId === currentGoalId : true),
  );

  const blockedMap = new Map<string, Task | null>();

  tasks.forEach((task) => {
    if (task.blockedById) {
      blockedMap.set(
        task.id,
        tasks.find((t) => t.id === task.blockedById && !t.completed) ?? null,
      );
    }
  });

  const titlesBacklog: Record<ActiveHorizon, string> = {
    month: "Весь бэклог",
    week: "Фокус месяца и бэклог",
    today: "Пул недели и бэклог",
  };
  const titlesCurrent: Record<ActiveHorizon, string> = {
    month: "Фокус месяца",
    week: "План на неделю",
    today: "План на сегодня",
  };
  const titlesCompleted: Record<ActiveHorizon, string> = {
    month: "Готово",
    week: "Готово",
    today: "Готово",
  };

  return (
    <>
      <TaskColumn
        tasks={backlog}
        goals={goals}
        title={titlesBacklog[currentHorizon]}
        blockedMap={blockedMap}
      />
      <TaskColumn
        tasks={current}
        goals={goals}
        title={titlesCurrent[currentHorizon]}
        blockedMap={blockedMap}
      />
      <TaskColumn
        tasks={completed}
        goals={goals}
        title={titlesCompleted[currentHorizon]}
        blockedMap={blockedMap}
      />
    </>
  );
}
