import { useEffect } from "react";
import "./App.css";
import { AuthModal } from "./components/AuthModal";
import { GoalPanel } from "./components/GoalPanel";
import { Header } from "./components/Header";
import { TabsPanel } from "./components/TabsPanel";
import { TaskBoard } from "./components/TaskBoard";
import { TaskModal } from "./components/TaskModal";
import { supabase } from "./lib/supabaseClient";
import { useBoardStore } from "./store/useBoardStore";
import { GoalModal } from "./components/GoalModal";

function App() {
  const setUserSession = useBoardStore((state) => state.setUserSession);

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const u = session?.user;
        setUserSession(u ? { id: u.id, email: u.email ?? null } : null);
      },
    );

    return () => listener.subscription.unsubscribe();
  }, [setUserSession]);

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
      <GoalModal />
      <TaskModal />
      <AuthModal />
      
    </>
  );
}

export default App;
