import { useBoardStore } from "../store/useBoardStore";

export function Header() {
  const openCreateTaskModal = useBoardStore(
    (state) => state.openCreateTaskModal,
  );
  const autoPlan = useBoardStore((state) => state.autoPlan);

  return (
    <>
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
            <button
              type="button"
              className="btn"
              id="autoPlanBtn"
              onClick={autoPlan}
            >
              ⚡ Собрать план на день
            </button>
            <button
              type="button"
              className="btn btn--primary"
              id="openTaskModalBtn"
              onClick={openCreateTaskModal}
            >
              + Задача
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
