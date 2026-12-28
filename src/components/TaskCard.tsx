import { useBoardStore } from "../store/useBoardStore";
import {
  type Priority,
  type Goal,
  type Task,
  type Horizon,
} from "../types/board";
import { getTaskHorizonActions } from "../utils/taskMove";
import { getTodayIso, isTaskLockedByDate } from "../utils/taskSchedule";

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
  const openEditTaskModal  = useBoardStore((state) => state.openEditTaskModal);
  const splitTask  = useBoardStore((state) => state.splitTask);

  const horizonActions = task.completed
    ? []
    : getTaskHorizonActions(task.horizon, currentHorizon);

  function onMoveHorizon(id: string, target: Horizon): void {
    moveTaskHorizon(id, target)
  }

  const todayIso = getTodayIso();
  const isDateLocked = isTaskLockedByDate(task, todayIso)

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
        {task.startDate && !task.completed && isDateLocked && (
          <div className="lock-banner">⏳ Доступно с {task.startDate}</div>
        )}
        {task.startDate && !task.completed && task.startDate === todayIso &&  (
          <div className="start-banner">🚀 Старт сегодня!</div>
        )}

        {task.notes && (
          <details className="card-notes">
            <summary>Подробности</summary>
            <p>{task.notes}</p>
          </details>
        )}

        <div className="card__actions">
            <button
            type="button"
            className="btn btn--sm"
            data-done="t-3:1"
            onClick={() => openEditTaskModal(task.id)}
          >
            Изменить
          </button>
          {!task.completed &&
            horizonActions.map((action) => (
              <button
                key={action.target}
                type="button"
                className="btn btn--sm"
                disabled={isDateLocked}
                title={isDateLocked ? `Задача переместится ${task.startDate}` : undefined}
                onClick={() => onMoveHorizon(task.id, action.target)}
              >
                {action.label}
              </button>
            ))}
          {task.duration >= 240 && !task.completed && 
            <button type="button" className="btn btn--sm" data-split="t-5" onClick={() => splitTask(task.id)}>✂ Разбить на шаги</button>
          }
         
          <button
            type="button"
            className="btn btn--sm"
            disabled={Boolean(blocker) || isDateLocked}
            title={blocker ? "Сначала завершите блокер" : isDateLocked ? `Задача откроется ${task.startDate}` : undefined}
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
