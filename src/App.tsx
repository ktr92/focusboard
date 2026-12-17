import "./App.css";
import { GoalPanel } from "./components/GoalPanel";
import { Header } from "./components/Header";
import { TabsPanel } from "./components/TabsPanel";
import { TaskBoard } from "./components/TaskBoard";
import { INITIAL_BOARD_SNAPSHOT } from "./data/mockBoard";

function App() {

  const data = INITIAL_BOARD_SNAPSHOT;
  const currentGoalId = "goal-frontend";

  return (
    <>
      <div className="app-wrapper">
        <Header />
        <main className="container main-content">
          <section className="goals-section" aria-label="Глобальные цели года">
            <GoalPanel goals={data.goals} tasks={data.tasks} currentGoalId="{currentGoalId}" />
          </section>
          <section
            className="horizon-bar"
            aria-label="Выбор масштаба планирования и бюджета"
          >
            <TabsPanel budgets={data.budgets} />
          </section>
          <section className="board" aria-label="Доска задач">
            <TaskBoard goals={data.tasks}/>
          </section>
        </main>
      </div>
    </>
  );
}

export default App;
