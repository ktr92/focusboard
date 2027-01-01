import { useMemo } from "react";
import type { Goal } from "./../types/board";
import { hoursCompleted, percentCompleted } from "../utils/goalStats";
import { useBoardStore } from "../store/useBoardStore";

export function GoalPanel() {
  const currentGoalId = useBoardStore((state) => state.currentGoalId);
  const changeGoal = useBoardStore((state) => state.changeCurrentGoalId);
  const tasks = useBoardStore((state) => state.tasks);
  const goals = useBoardStore((state) => state.goals);
  const openCreateGoalModal = useBoardStore(
    (state) => state.openCreateGoalModal,
  );
  const openEditGoalModal = useBoardStore((state) => state.openEditGoalModal);

  const currentGoal = goals.find((g) => g.id === currentGoalId);

  const goalsWithStats = useMemo(() => {
    return goals.map((goal: Goal) => {
      return {
        goal,
        hours: hoursCompleted(goal, tasks),
        percent: percentCompleted(goal, tasks),
      };
    });
  }, [tasks, goals]);

  return (
    <>
      <div className="goals-header">
        <h2>
          Глобальные цели года (прогресс считается в часах по закрытым задачам)
        </h2>
        <div className="goals-buttons">
        <button
          type="button"
          className="btn btn--sm"
          onClick={openCreateGoalModal}
        >
          + Цель
        </button>
        {currentGoalId !== null && (
          <button
            type="button"
            className="btn btn--sm"
            id="resetGoalFilterBtn"
            onClick={() => changeGoal(null)}
          >
            Показать все цели
          </button>
        )}
        </div>
      </div>

      {currentGoalId !== null && currentGoal?.description && (
        <div className="goals-text">{currentGoal?.description}</div>
      )}

      <div className="goals-strip" id="goalsStrip">
        {goalsWithStats.map(({ goal, hours, percent }) => (
          <div
            role="button"
            tabIndex={0}
            className="goal-pill"
            style={{ "--goal-color": `${goal.color}` } as React.CSSProperties}
            aria-pressed={currentGoalId === goal.id}
            data-goal-id={goal.id}
            key={goal.id}
            onClick={() =>
              changeGoal(currentGoalId === goal.id ? null : goal.id)
            }
          >
            <div className="goal-pill__title">
              <span>{goal.title}</span>
              <span>
                {goal.targetHours ? `${Math.min(100, percent)}%` : `${hours}ч`}
              </span>
              <button
                type="button"
                className="btn btn--sm"
                aria-label="Редактировать цель"
                onClick={(e) => {
                  e.stopPropagation();
                  openEditGoalModal(goal.id);
                }}
              >
                ✎
              </button>
            </div>
            <div className="goal-pill__meta">
              {hours} ч {goal.targetHours && `из ${goal.targetHours} ч`}{" "}
            </div>
            <div className="goal-mini-bar">
              <span
                style={
                  {
                    inlineSize: `${Math.min(100, percent)}%`,
                  } as React.CSSProperties
                }
              ></span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
