import { useEffect, useRef } from "react";
import { useBoardStore } from "../store/useBoardStore";

export function GoalModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isGoalModalOpen = useBoardStore((state) => state.isGoalModalOpen);
  const closeGoalModal = useBoardStore((state) => state.closeGoalModal);
  const editingGoalId = useBoardStore((state) => state.editingGoalId);
  const upsertGoal = useBoardStore((state) => state.upsertGoal);
  const deleteGoal = useBoardStore((state) => state.deleteGoal);

  const goals = useBoardStore((state) => state.goals);
  const editingGoal = goals.find((t) => t.id === editingGoalId);

  function handleCloseModal(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) {
      closeGoalModal();
    }
  }

  function handledeleteGoal(id: string) {
   if (window.confirm("Удалить цель безвозвратно?")) {
    deleteGoal(id)
    closeGoalModal()

   }
  }

  function handleFormSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const title = String(formData.get("title") ?? "").trim();
    if (!title) return;

    const color = String(formData.get("color") ?? "#6366f1").trim();
    if (!color) return;

    const rawTarget = String(formData.get("targetHours") ?? "");
    const targetHours = rawTarget === "" ? null : Number(rawTarget);
    const baseHours = Number(formData.get("baseHours") ?? 0);

    const description = String(formData.get("description") ?? "").trim();

    upsertGoal({
      id: editingGoal?.id,
      title,
      color,
      targetHours,
      baseHours,
      description,
    });
    closeGoalModal()
  }

  useEffect(() => {
    if (isGoalModalOpen) {
      if (!dialogRef.current?.open) {
        dialogRef.current?.showModal();
      }
    } else {
      if (dialogRef.current?.open) {
        dialogRef.current?.close();
      }
    }
  }, [isGoalModalOpen]);

  return (
    <>
      <dialog
        id="goalDialog"
        ref={dialogRef}
        onClick={handleCloseModal}
        onClose={closeGoalModal}
      >
        <form
          onSubmit={handleFormSubmit}
          className="dialog-body"
          id="goalForm"
          key={isGoalModalOpen ? (editingGoal?.id ?? "new") : "closed"}
        >
          <div className="dialog-head">
            <h2>{editingGoal?.title ?? "Новая цель"}</h2>
            <button
              type="button"
              onClick={closeGoalModal}
              formNoValidate
              className="btn btn--sm"
              aria-label="Закрыть"
            >
              ✕
            </button>
          </div>

          <div className="field">
            <label htmlFor="goalTitle">Название цели *</label>
            <input
              id="goalTitle"
              name="title"
              type="text"
              defaultValue={editingGoal?.title ?? ""}
              required
              placeholder="Например: изучить Английский язык"
            />
          </div>

          <div className="field-row field-row--auto">
            <div className="field">
              <label htmlFor="targetHours">Целевое количество часов</label>
              <input
                id="targetHours"
                name="targetHours"
                type="number"
                defaultValue={editingGoal?.targetHours ?? ""}
              />
            </div>
            <div className="field">
              <label htmlFor="baseHours">Наработанные часы до старта</label>
              <input
                id="baseHours"
                name="baseHours"
                type="number"
                defaultValue={editingGoal?.baseHours ?? ""}
              />
            </div>

            <div className="field">
              <label htmlFor="color">Цвет карточки/бейджа</label>
              <input
                id="color"
                name="color"
                type="color"
                defaultValue={editingGoal?.color ?? "#6366f1"}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="goalNotes">Подробности / мини-чеклист</label>
            <textarea
              id="goalNotes"
              name="description"
              placeholder="Описание"
              defaultValue={editingGoal?.description ?? ""}
            ></textarea>
          </div>

          <div className="dialog-foot">
            <button
              type="button"
              className="btn"
              id="cancelDialogBtn"
              onClick={closeGoalModal}
            >
              Отмена
            </button>
            {editingGoal && (
              <button
                type="button"
                className="btn"
                id="deleteDialogBtn"
                style={{ color: "var(--danger, #ef4444)" }}
                onClick={() => handledeleteGoal(editingGoal.id)}
              >
                Удалить
              </button>
            )}

            <button type="submit" className="btn btn--primary">
              {editingGoal ? "Сохранить" : "Создать цель"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
