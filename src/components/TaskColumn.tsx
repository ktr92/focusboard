import { TaskCard } from "./TaskCard";

export function TaskColumn() {
  return (
    <>
      <section className="column">
        <div className="column__head">
          <h2 className="column__title">
            <span id="sourceColTitle">Пул недели и бэклог</span>{" "}
            <span className="count-badge" id="count-source">
              4
            </span>
          </h2>
          <span className="column__time" id="time-source">
            9.5 ч
          </span>
        </div>
        <div className="task-list" id="list-source">
          <TaskCard />
          <TaskCard />
          <TaskCard />
        </div>
      </section>
    </>
  );
}
