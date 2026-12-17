import { useMemo } from "react";
import type { Goal, Task } from "./../types/board";
import { hoursCompleted, percentCompleted } from "../utils/goalStats";

export function GoalPanel({
  goals,
  tasks,
  currentGoalId,
}: {
  goals: Goal[];
  tasks: Task[];
  currentGoalId: string | null;
}) {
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
        <button
          type="button"
          className="btn btn--sm"
          id="resetGoalFilterBtn"
          hidden
        >
          Показать все цели
        </button>
      </div>
      <div className="goals-strip" id="goalsStrip">
        {goalsWithStats.map(({goal, hours, percent}) => (
          <button
            type="button"
            className="goal-pill"
            style={{ "--goal-color": `${goal.color}` } as React.CSSProperties}
            aria-pressed={currentGoalId === goal.id}
            data-goal-id={goal.id}
            key={goal.id}
          >
            <div className="goal-pill__title">
              <span>{goal.title}</span>
              <span>{goal.targetHours ? `${Math.min(100, percent)}%` : `${hours}ч` }</span>
            </div>
            <div className="goal-pill__meta">
              {hours} ч{" "}
              {goal.targetHours && `из ${goal.targetHours} ч`}{" "}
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
          </button>
        ))}
      </div>
    </>
  );
}
