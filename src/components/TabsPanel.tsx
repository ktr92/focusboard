import { INITIAL_BOARD_SNAPSHOT } from "../data/mockBoard";

export function TabsPanel() {
 const data = INITIAL_BOARD_SNAPSHOT;
  return (
    <>
      <div className="tabs" role="tablist" aria-label="Горизонт планирования">
        <button
          type="button"
          className="tab-btn"
          role="tab"
          aria-selected="true"
          data-view="today"
        >
          День
        </button>
        <button
          type="button"
          className="tab-btn"
          role="tab"
          aria-selected="false"
          data-view="week"
        >
          Неделя
        </button>
        <button
          type="button"
          className="tab-btn"
          role="tab"
          aria-selected="false"
          data-view="month"
        >
          Месяц
        </button>
      </div>

      <div className="budget-box" id="budgetBox">
        <label htmlFor="budgetSelect">
          <strong id="budgetLabel">Бюджет дня:</strong>
        </label>
        <select id="budgetSelect" className="select-input"  defaultValue={240}>
          <option value="120">2 ч (120 мин)</option>
          <option value="180">3 ч (180 мин)</option>
          <option value="240">
            4 ч (240 мин)
          </option>
          <option value="360">6 ч (360 мин)</option>
          <option value="480">8 ч (480 мин)</option>
        </select>
        <div className="progress-wrap">
          <div
            className="progress-fill"
            id="budgetFill"
            style={{ "inlineSize": "50%" } as React.CSSProperties}
          ></div>
        </div>
        <output id="budgetOutput">2 ч из 4 ч (50%)</output>
      </div>
    </>
  );
}
