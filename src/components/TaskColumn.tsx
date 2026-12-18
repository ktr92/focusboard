import type { Goal, Task } from "../types/board";
import { TaskCard } from "./TaskCard";

export function TaskColumn({tasks, goals, title, blockedMap}: {tasks: Task[], goals: Goal[], title: string, blockedMap: Map<string, Task | null>}) {
  const totalTimeMinutes = tasks.reduce((acc,task) => acc + task.duration, 0)
  return (
    <>
      <section className="column">
        <div className="column__head">
          <h2 className="column__title">
            <span id="sourceColTitle">{title}</span>{" "}
            <span className="count-badge" id="count-source">
              {tasks.length}
            </span>
          </h2>
          <span className="column__time" id="time-source">
            {Math.round(totalTimeMinutes / 60 * 10) / 10} ч
          </span>
        </div>
        <div className="task-list" id="list-source">
          {tasks.map(task => <TaskCard key={task.id} task={task} goal={goals.find(g => g.id === task.goalId) ?? null} blockedMap={blockedMap}/>)}
        </div>
      </section>
    </>
  );
}
