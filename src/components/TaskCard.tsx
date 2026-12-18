import { useBoardStore } from "../store/useBoardStore";
import {
  type Priority,
  type Goal,
  type Task,
  type Horizon,
} from "../types/board";
import { getTaskHorizonActions } from "../utils/taskMove";

const PRIORITYMAP = new Map<Priority, string>([
  ["high", "Высокий"],
  ["medium", "Средний"],
  ["low", "Низкий"],
]);
const HORIZONMAP = new Map<Horizon, string>([
  ["month", "Месяц"],
  ["week", "Неделя"],
  ["today", "Сегодня"],
  ["backlog", "Бэклог"],
]);

export function TaskCard({
  task,
  goal,
  blockedMap,
}: {
  task: Task;
  goal: Goal | null;
  blockedMap: Map<string, Task | null>;
}) {
  const taskHours = Math.round((task.duration / 60) * 10) / 10;
  const blocker = blockedMap.get(task.id);

  const currentHorizon = useBoardStore((state) => state.currentHorizon);
  const moveTaskHorizon  = useBoardStore((state) => state.moveTaskHorizon);
  const deleteTask  = useBoardStore((state) => state.deleteTask);
  const toggleTaskCompleted  = useBoardStore((state) => state.toggleTaskCompleted);

  const horizonActions = task.completed
    ? []
    : getTaskHorizonActions(task.horizon, currentHorizon);

  function onMoveHorizon(id: string, target: Horizon): void {
    moveTaskHorizon(id, target)
  }

  return (
    <>
      <article className={`card ${task.completed ? "card--done" : ""} `}>
        <div className="card__top">
          <span className={`tag tag--${task.priority}`}>
            {PRIORITYMAP.get(task.priority)}
          </span>
          <span className={`tag tag--horizon`}>
            {HORIZONMAP.get(task.horizon)}
          </span>
          {goal && (
            <span
              className="tag tag--goal"
              style={
                {
                  "--goal-color": goal ? goal.color : "#eef0f6",
                } as React.CSSProperties
              }
            >
              {goal?.title}
            </span>
          )}
          <span className="tag tag--time">{taskHours} ч</span>
        </div>
        <h3 className="card__title">{task.title}</h3>
        {task.deadline && (
          <div className="card__deadline">Дедлайн: {task.deadline}</div>
        )}
        {task.blockedById && blocker && (
          <div className="lock-banner">🔒 Ждёт: {blocker.title}</div>
        )}

        {task.notes && (
          <details className="card-notes">
            <summary>Подробности</summary>
            <p>{task.notes}</p>
          </details>
        )}

        <div className="card__actions">
          {!task.completed &&
            horizonActions.map((action) => (
              <button
                key={action.target}
                type="button"
                className="btn btn--sm"
                onClick={() => onMoveHorizon(task.id, action.target)}
              >
                {action.label}
              </button>
            ))}
          <button
            type="button"
            className="btn btn--sm"
            disabled={Boolean(blocker)}
            title={blocker ? "Сначала завершите блокер" : undefined}
            data-done="t-3:1"
            onClick={() => toggleTaskCompleted(task.id)}
          >
            {task.completed ? "↩ Вернуть" : "✓ Готово"}
          </button>
          <button
            type="button"
            className="btn btn--sm btn--danger"
            data-del="t-3"
            onClick={() => deleteTask(task.id)}
          >
            Удалить
          </button>
        </div>
      </article>
    </>
  );
}
