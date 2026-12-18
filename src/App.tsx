import { useState } from "react";
import "./App.css";
import { GoalPanel } from "./components/GoalPanel";
import { Header } from "./components/Header";
import { TabsPanel } from "./components/TabsPanel";
import { TaskBoard } from "./components/TaskBoard";
import { INITIAL_BOARD_SNAPSHOT } from "./data/mockBoard";
import type { ActiveHorizon, HorizonBudgets } from "./types/board";

function App() {

  const data = INITIAL_BOARD_SNAPSHOT;

  const [currentGoalId, setCurrentGoalId] = useState<string | null>(null);
  const [currentHorizon, setCurrentHorizon] = useState<ActiveHorizon>('week');
  const [budgets, setBudgets] = useState<HorizonBudgets>(data.budgets);
  

  function changeGoal(goalId: string | null): void {
    setCurrentGoalId(goalId)
  }
  function onChangeHorizon(horizon: ActiveHorizon): void {
    setCurrentHorizon(horizon)
  }
  function onChangeBudget(horizon: ActiveHorizon, minutes: number): void {
    setBudgets((prev) => ({ ...prev, [horizon]: minutes}))
  }

  return (
    <>
      <div className="app-wrapper">
        <Header />
        <main className="container main-content">
          <section className="goals-section" aria-label="Глобальные цели года">
            <GoalPanel goals={data.goals} tasks={data.tasks} currentGoalId={currentGoalId} changeGoal={changeGoal} />
          </section>
          <section
            className="horizon-bar"
            aria-label="Выбор масштаба планирования и бюджета"
          >
            <TabsPanel currentBudget={budgets} onChangeBudget={onChangeBudget} currentHorizon={currentHorizon} onChangeHorizon={onChangeHorizon} />
          </section>
          <section className="board" aria-label="Доска задач">
            <TaskBoard goals={data.goals}/>
          </section>
        </main>
      </div>
    </>
  );
}

export default App;
