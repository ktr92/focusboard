import { useBoardStore } from "../store/useBoardStore";

export function Header() {
  const openCreateTaskModal = useBoardStore(
    (state) => state.openCreateTaskModal,
  );
  const autoPlan = useBoardStore((state) => state.autoPlan);
  const undo = useBoardStore((state) => state.undo);
  const redo = useBoardStore((state) => state.redo);

  const canUndo = useBoardStore((state) => state.past).length;
  const canRedo = useBoardStore((state) => state.future).length;
  const userEmail = useBoardStore((state) => state.userEmail);
  const openAuthModal = useBoardStore((state) => state.openAuthModal);

  return (
    <>
      <header className="app-header">
        <div className="container header-grid">
          <div className="brand">
            <h1>FocusBoard</h1>
            <span className="brand-badge">Год → Месяц → Неделя → День</span>
          </div>
          <div className="toolbar">
            <button type="button" className="btn" id="undoBtn" disabled={!canUndo} onClick={undo}>
              ↶ Отменить
            </button>
            <button type="button" className="btn" id="redoBtn" disabled={!canRedo} onClick={redo}>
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
            <button
              type="button"
              className="btn"
              id="openAuthModalBtn"
              onClick={openAuthModal}
            >
              {userEmail ?? "Войти"}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
