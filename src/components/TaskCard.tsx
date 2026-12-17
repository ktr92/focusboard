export function TaskCard() {
  return (
    <>
      <article className="card ">
        <div className="card__top">
          <span className="tag tag--high">Высокий</span>
          <span className="tag tag--horizon">Неделя</span>
          <span
            className="tag tag--goal"
            style={{ "--goal-color": "#059669" } as React.CSSProperties}
          >
            Пет-проект на Capacitor
          </span>
          <span className="tag tag--time">2 ч</span>
        </div>
        <h3 className="card__title">
          Собрать стор Undo / Redo и адаптер хранения
        </h3>
        <div className="card__deadline">Дедлайн: 2026-12-20</div>
        <div className="lock-banner">
          🔒 Ждёт: Написать алгоритм поиска циклов зависимостей (hasCycle)
        </div>

        <details className="card-notes">
          <summary>Подробности</summary>
          <p>Разделить past / present / future на 20 шагов.</p>
        </details>

        <div className="card__actions">
          <button
            type="button"
            className="btn btn--sm"
            data-horizon="t-3:today"
          >
            В сегодня
          </button>

          <button
            type="button"
            className="btn btn--sm"
            disabled
            title="Сначала завершите блокер"
            data-done="t-3:1"
          >
            ✓ Готово
          </button>
          <button
            type="button"
            className="btn btn--sm btn--danger"
            data-del="t-3"
          >
            Удалить
          </button>
        </div>
      </article>
    </>
  );
}
