import { useEffect, useRef } from "react";
import { useBoardStore } from "../store/useBoardStore";
import { hasCycle } from "./../utils/hasCycle";
import { getTodayIso } from "../utils/taskSchedule";
import {
  type Duration,
  isDuration,
  type Horizon,
  isHorizon,
  type Priority,
  isPriority,
} from "../types/board";

export function TaskModal() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isTaskModalOpen = useBoardStore((state) => state.isTaskModalOpen);
  const closeTaskModal = useBoardStore((state) => state.closeTaskModal);
  const editingTaskId = useBoardStore((state) => state.editingTaskId);
  const upsertTask = useBoardStore((state) => state.upsertTask);
  const tasks = useBoardStore((state) => state.tasks);
  const goals = useBoardStore((state) => state.goals);
  const editingTask = tasks.find((t) => t.id === editingTaskId);

  function handleCloseModal(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) {
      closeTaskModal();
    }
  }

  function handleFormSubmit(e: React.SubmitEvent<HTMLFormElement>) {
   e.preventDefault()
    const formData = new FormData(e.currentTarget);
    const title = String(formData.get("title") ?? "").trim();
    if (!title) return;

    const rawDuration = Number(formData.get("duration"));
    const duration: Duration = isDuration(rawDuration) ? rawDuration : 60;

    const rawHorizon = formData.get("horizon");
    const horizon: Horizon = isHorizon(rawHorizon) ? rawHorizon : "backlog";

    const rawPriority = formData.get("priority");
    const priority: Priority = isPriority(rawPriority) ? rawPriority : "medium";

    const rawGoalId = formData.get("goalId");
    const goalId =
      typeof rawGoalId === "string" && rawGoalId !== "" ? rawGoalId : null;

    const rawBlockedById = formData.get("blockedById");
    const blockedById =
      typeof rawBlockedById === "string" && rawBlockedById !== ""
        ? rawBlockedById
        : null;

    const rawDeadline = formData.get("deadline");
    const deadline =
      typeof rawDeadline === "string" && rawDeadline !== ""
        ? rawDeadline
        : null;

    const rawStartDate = formData.get("startDate");
    const startDate =
      typeof rawStartDate === "string" && rawStartDate !== ""
        ? rawStartDate
        : null;

    const rawNotes = formData.get("notes");
    const notes = typeof rawNotes === "string" ? rawNotes.trim() : "";
    upsertTask({
      id: editingTask?.id,
      title,
      duration,
      horizon,
      priority,
      goalId,
      deadline,
      startDate,
      blockedById,
      notes,
    });
  }

  useEffect(() => {

    if (isTaskModalOpen) {
     if (!dialogRef.current?.open) {
      dialogRef.current?.showModal();
     }
    } else {
     if (dialogRef.current?.open) {
      dialogRef.current?.close();
     }
    }
  }, [isTaskModalOpen]);

  return (
    <>
      <dialog
        id="taskDialog"
        ref={dialogRef}
        onClick={handleCloseModal}
        onClose={closeTaskModal}
      >
        <form
          onSubmit={handleFormSubmit}
          className="dialog-body"
          id="taskForm"
          key={isTaskModalOpen ? (editingTask?.id ?? "new") : "closed"}
        >
          <div className="dialog-head">
            <h2>{editingTask?.title ?? "Новая задача"}</h2>
            <button
              type="button"
              onClick={closeTaskModal}
              formNoValidate
              className="btn btn--sm"
              aria-label="Закрыть"
            >
              ✕
            </button>
          </div>

          <div className="field">
            <label htmlFor="taskTitle">Название задачи *</label>
            <input
              id="taskTitle"
              name="title"
              type="text"
              defaultValue={editingTask?.title ?? ""}
              required
              placeholder="Например: Подключить SupabaseAdapter для задач"
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="taskDuration">Оценка времени</label>
              <select
                id="taskDuration"
                name="duration"
                defaultValue={editingTask?.duration ?? 60}
              >
                <option value="15">15 мин (0.25 ч)</option>
                <option value="30">30 мин (0.5 ч)</option>
                <option value="60">1 час</option>
                <option value="120">2 часа</option>
                <option value="240">4 часа</option>
                <option value="360">6 часов (крупная)</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="taskHorizon">Горизонт</label>
              <select
                id="taskHorizon"
                name="horizon"
                defaultValue={editingTask?.horizon ?? "backlog"}
              >
                <option value="today">Сегодня</option>
                <option value="week">На этой неделе</option>
                <option value="month">В этом месяце</option>
                <option value="backlog">Бэклог</option>
              </select>
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="taskPriority">Приоритет</label>
              <select
                id="taskPriority"
                name="priority"
                defaultValue={editingTask?.priority ?? "medium"}
              >
                <option value="high">Высокий</option>
                <option value="medium">Средний</option>
                <option value="low">Низкий</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="taskGoal">Цель года</label>
              <select id="taskGoal" name="goalId" defaultValue={editingTask?.goalId ?? ""}>
                <option value="">— Без цели —</option>
                {goals.map((goal) => (
                  <option value={goal.id} key={goal.id}>
                    {goal.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="taskDeadline">Дедлайн</label>
              <input
                id="taskDeadline"
                name="deadline"
                type="date"
                defaultValue={editingTask?.deadline ?? ""}
              />
            </div>

            <div className="field">
              <label htmlFor="taskStartDate">Дата старта</label>
              <input
                id="taskStartDate"
                name="startDate"
                type="date"
                defaultValue={editingTask?.startDate ?? ""}
              />
            </div>

            
          </div>

          <div className="field">
              <label htmlFor="taskBlocker">Блокер (ждёт задачу)</label>
              <select
                id="taskBlocker"
                name="blockedById"
                defaultValue={editingTask?.blockedById ?? ""}
              >
               <option value="">— Нет блокера —</option>
                {editingTask &&
                  tasks
                    .filter(
                      (task) =>
                        task.id !== editingTask.id &&
                        !hasCycle(tasks, editingTask.id, task.id),
                    )
                    .map((task) => (
                      <option value={task.id} key={task.id}>
                        {task.title}
                      </option>
                    ))}
                {!editingTask &&
                  tasks.map((task) => (
                    <option value={task.id} key={task.id}>
                      {task.title}
                    </option>
                  ))}
              </select>
            </div>

          <div className="field">
            <label htmlFor="taskNotes">Подробности / мини-чеклист</label>
            <textarea
              id="taskNotes"
              name="notes"
              placeholder="Опциональные заметки"
              defaultValue={editingTask?.notes ?? ""}
            ></textarea>
          </div>

          <div className="dialog-foot">
            <button
              type="button"
              className="btn"
              id="cancelDialogBtn"
              onClick={closeTaskModal}
            >
              Отмена
            </button>
            <button type="submit" className="btn btn--primary">
              {editingTask ? "Сохранить" : "Создать задачу"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
