import "./App.css";
import { GoalPanel } from "./components/GoalPanel";
import { Header } from "./components/Header";
import { TabsPanel } from "./components/TabsPanel";
import { TaskBoard } from "./components/TaskBoard";

function App() {
  return (
    <>
      <div className="app-wrapper">
        <Header />
        <main className="container main-content">
          <section className="goals-section" aria-label="Глобальные цели года">
            <GoalPanel />
          </section>
          <section
            className="horizon-bar"
            aria-label="Выбор масштаба планирования и бюджета"
          >
            <TabsPanel />
          </section>
          <section className="board" aria-label="Доска задач">
            <TaskBoard />
          </section>
        </main>
      </div>
    </>
  );
}

export default App;
