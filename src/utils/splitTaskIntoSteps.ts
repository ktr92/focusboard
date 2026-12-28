import type { Task } from "../types/board";

const STEP = 120;

export function splitTaskIntoSteps(task: Task): Task[] {
  if (task.duration < 240) return [task];
  const total = task.duration;
  const iseven = total % STEP === 0;
  const size = Math.ceil(total / STEP);
  const steps: Task[] = [];
  for (let index = 0; index < size; index++) {
    steps.push({
      id: crypto.randomUUID(),
      title: `${task.title} — шаг ${index + 1}/${size}`,
      duration: index === size - 1 && !iseven ? 60 : STEP,
      priority: task.priority,
      horizon: task.horizon,
      completed: false,
      deadline: task.deadline,
      goalId: task.goalId,
      blockedById: index === 0 ? task.blockedById : steps[index - 1].id,
      notes: index === 0 ? task.notes : "",
      startDate: task.startDate,
    });
  }

  return steps;
}
