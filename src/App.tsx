import "./App.css";

function App() {
  return (
    <>
      <div className="app-wrapper">
        <header className="app-header">
          <div className="container header-grid">
            <div className="brand">
              <h1>FocusBoard</h1>
              <span className="brand-badge">Год → Месяц → Неделя → День</span>
            </div>
            <div className="toolbar">
              <button type="button" className="btn" id="undoBtn" disabled>
                ↶ Отменить
              </button>
              <button type="button" className="btn" id="redoBtn" disabled>
                ↷ Повторить
              </button>
              <button type="button" className="btn" id="autoPlanBtn">
                ⚡ Собрать план на день
              </button>
              <button
                type="button"
                className="btn btn--primary"
                id="openTaskModalBtn"
              >
                + Задача
              </button>
            </div>
          </div>
        </header>
        <main className="container main-content">
          <section className="goals-section" aria-label="Глобальные цели года">
            <div className="goals-header">
              <h2>
                Глобальные цели года (прогресс считается в часах по закрытым
                задачам)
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
            <div className="goals-strip" id="goalsStrip"></div>
          </section>
        </main>
      </div>
    </>
  );
}

export default App;
