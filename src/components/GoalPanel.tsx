export function GoalPanel() {
  return (
    <>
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
        <div className="goals-strip" id="goalsStrip">
          <button type="button" className="goal-pill" style={{"--goal-color": "#4f46e5"} as React.CSSProperties} aria-pressed="false" data-goal-id="g-en">
            <div className="goal-pill__title">
              <span>Изучить английский (B2)</span>
              <span>18%</span>
            </div>
            <div className="goal-pill__meta">
              14.5 ч из 80 ч
            </div>
            <div className="goal-mini-bar"><span style={{"inline-size": "18%"} as React.CSSProperties}></span></div>
          </button>
        
          <button type="button" className="goal-pill" style={{"--goal-color": "#0891b2"} as React.CSSProperties} aria-pressed="false" data-goal-id="g-fe">
            <div className="goal-pill__title">
              <span>Middle Frontend + React/TS</span>
              <span>32%</span>
            </div>
            <div className="goal-pill__meta">
              19 ч из 60 ч
            </div>
            <div className="goal-mini-bar"><span style={{"inline-size": "32%"} as React.CSSProperties}></span></div>
          </button>
        
          <button type="button" className="goal-pill" style={{"--goal-color": "#059669"} as React.CSSProperties} aria-pressed="false" data-goal-id="g-pet">
            <div className="goal-pill__title">
              <span>Пет-проект на Capacitor</span>
              <span>16%</span>
            </div>
            <div className="goal-pill__meta">
              6.5 ч из 40 ч
            </div>
            <div className="goal-mini-bar"><span style={{"inline-size": "16%"} as React.CSSProperties}></span></div>
          </button>
        
          <button type="button" className="goal-pill" style={{"--goal-color": "#d97706"} as React.CSSProperties} aria-pressed="false" data-goal-id="g-fit">
            <div className="goal-pill__title">
              <span>Спорт и спина без боли</span>
              <span>22 ч</span>
            </div>
            <div className="goal-pill__meta">
              Вложено: 22 ч
            </div>
            <div className="goal-mini-bar"><span style={{"inline-size": "100%"} as React.CSSProperties}></span></div>
          </button>
        
          <button type="button" className="goal-pill" style={{"--goal-color": "#9333ea"} as React.CSSProperties} aria-pressed="false" data-goal-id="g-read">
            <div className="goal-pill__title">
              <span>Техническая литература</span>
              <span>28%</span>
            </div>
            <div className="goal-pill__meta">
              7 ч из 25 ч
            </div>
            <div className="goal-mini-bar"><span style={{"inline-size": "28%"} as React.CSSProperties}></span></div>
          </button>
        </div>
    </>
  );
}
