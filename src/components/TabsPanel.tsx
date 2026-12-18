import { useBoardStore } from "../store/useBoardStore";
import type { ActiveHorizon } from "../types/board";
import { getHorizonUsedMinutes } from "../utils/horizonStats";

export function TabsPanel() {
  const BUDGET_LABELS: Record<ActiveHorizon, string> = {
    today: "Бюджет дня:",
    week: "Бюджет недели:",
    month: "Бюджет месяца:",
  };
  const currentHorizon = useBoardStore((state) => state.currentHorizon);
  const changeCurrentHorizon = useBoardStore(
    (state) => state.changeCurrentHorizon,
  );
  const tasks = useBoardStore((state) => state.tasks)

  const currentBudget = useBoardStore((state) => state.budgets);
  const onChangeBudget = useBoardStore((state) => state.onChangeBudget);

  const usedMinutes = getHorizonUsedMinutes(tasks, currentHorizon);
  const usedHours = Math.round((usedMinutes / 60) * 10) / 10;
  const percent =
    Math.round((usedMinutes / currentBudget[currentHorizon]) * 100 * 10) / 10;

  return (
    <>
      <div className="tabs" role="tablist" aria-label="Горизонт планирования">
        <button
          type="button"
          className="tab-btn"
          role="tab"
          aria-selected={currentHorizon === "today"}
          data-view="today"
          onClick={() => changeCurrentHorizon("today")}
        >
          День
        </button>
        <button
          type="button"
          className="tab-btn"
          role="tab"
          aria-selected={currentHorizon === "week"}
          data-view="week"
          onClick={() => changeCurrentHorizon("week")}
        >
          Неделя
        </button>
        <button
          type="button"
          className="tab-btn"
          role="tab"
          aria-selected={currentHorizon === "month"}
          data-view="month"
          onClick={() => changeCurrentHorizon("month")}
        >
          Месяц
        </button>
      </div>

      <div className="budget-box" id="budgetBox">
        <label htmlFor="budgetSelect">
          <strong id="budgetLabel">{BUDGET_LABELS[currentHorizon]}</strong>
        </label>
        {currentHorizon === "today" && (
          <select
            id="budgetSelect"
            className="select-input"
            value={currentBudget[currentHorizon]}
            onChange={(e) =>
              onChangeBudget(currentHorizon, Number(e.target.value))
            }
          >
            <option value="120">2 ч (120 мин)</option>
            <option value="180">3 ч (180 мин)</option>
            <option value="240">4 ч (240 мин)</option>
            <option value="360">6 ч (360 мин)</option>
            <option value="480">8 ч (480 мин)</option>
          </select>
        )}
        {currentHorizon === "week" && (
          <select
            id="budgetSelect"
            className="select-input"
            value={currentBudget[currentHorizon]}
            onChange={(e) =>
              onChangeBudget(currentHorizon, Number(e.target.value))
            }
          >
            <option value="600">10 ч (600 мин)</option>
            <option value="900">15 ч (900 мин)</option>
            <option value="1200">20 ч (1200 мин)</option>
            <option value="1500">25 ч (1500 мин)</option>
            <option value="1800">30 ч (1800 мин)</option>
          </select>
        )}
        {currentHorizon === "month" && (
          <select
            id="budgetSelect"
            className="select-input"
            value={currentBudget[currentHorizon]}
            onChange={(e) =>
              onChangeBudget(currentHorizon, Number(e.target.value))
            }
          >
            <option value="2400">40 ч (2400 мин)</option>
            <option value="3600">60 ч (3600 мин)</option>
            <option value="4800">80 ч (4800 мин)</option>
            <option value="6000">100 ч (6000 мин)</option>
          </select>
        )}

        <div className="progress-wrap">
          <div
            className="progress-fill"
            id="budgetFill"
            style={
              {
                inlineSize: `${Math.min(percent, 100)}%`,
              } as React.CSSProperties
            }
          ></div>
        </div>
        <output id="budgetOutput">
          {usedHours} ч из {currentBudget[currentHorizon] / 60} ч ({percent}
          %)
        </output>
      </div>
    </>
  );
}
