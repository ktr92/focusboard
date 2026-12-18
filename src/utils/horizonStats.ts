import type { ActiveHorizon, Horizon, Task } from "../types/board";
export const INCLUDED_HORIZONS: Record<ActiveHorizon, Horizon[]> = {
  today: ["today"],
  week: ["week", "today"],
  month: ["month", "week", "today"],
};
export const ABOVE_HORIZONS: Record<ActiveHorizon, Horizon[]> = {
  today: ["month", "week", "backlog"],
  week: ["month", "backlog"],
  month: ["backlog"],
};
export function getHorizonUsedMinutes(
  tasks: Task[],
  activeHorizon: ActiveHorizon,
): number {
  const total = tasks.reduce(
    (acc, t) =>
      INCLUDED_HORIZONS[activeHorizon].includes(t.horizon)
        ? acc + t.duration
        : acc,
    0,
  );
  return Math.round(total * 10) / 10;
}
