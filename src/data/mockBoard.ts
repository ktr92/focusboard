import type { BoardSnapshot } from "../types/board";

export const INITIAL_BOARD_SNAPSHOT: BoardSnapshot = {
  budgets: {
    today: 240, // 4 часа на день
    week: 1200, // 20 часов на неделю
    month: 4800, // 80 часов на месяц
  },
  goals: [
    {
      id: "goal-frontend",
      title: "Senior Frontend & Архитектура",
      color: "#6366f1",
      targetHours: 120,
      baseHours: 42,
    },
    {
      id: "goal-pet",
      title: "Запуск FocusBoard MVP",
      color: "#10b981",
      targetHours: 60,
      baseHours: 14,
    },
    {
      id: "goal-health",
      title: "Регулярный спорт и режим",
      color: "#f59e0b",
      targetHours: null, // накопительный счётчик без верхней планки
      baseHours: 28,
    },
  ],
  tasks: [
    // --- СЕГОДНЯ (today) ---
    {
      id: "task-1",
      title: "Перенести стили и сетку из макета",
      duration: 120,
      priority: "high",
      horizon: "today",
      completed: true,
      deadline: "2026-12-17",
      goalId: "goal-pet",
      blockedById: null,
      notes: "Разложить CSS по слоям @layer reset, tokens, layout, components.",
      startDate: null,
    },
    {
      id: "task-2",
      title: "Собрать карточку задачи TaskCard",
      duration: 60,
      priority: "high",
      horizon: "today",
      completed: false,
      deadline: "2026-12-17",
      goalId: "goal-pet",
      blockedById: null,
      notes: "Добавить раскрытие заметок через нативный <details>.",
      startDate: null,
    },
    {
      id: "task-3",
      title: "Подключить стор Zustand к доске",
      duration: 120,
      priority: "medium",
      horizon: "today",
      completed: false,
      deadline: "2026-12-18",
      goalId: "goal-pet",
      blockedById: "task-2", // заблокирована задачей task-2!
      notes: "Нельзя закрыть, пока не готова вёрстка TaskCard.",
      startDate: null,
    },

    // --- НЕДЕЛЯ (week) ---
    {
      id: "task-4",
      title: "Разобрать паттерны проектирования сторов",
      duration: 120,
      priority: "medium",
      horizon: "week",
      completed: false,
      deadline: "2026-12-20",
      goalId: "goal-frontend",
      blockedById: null,
      notes: "",
      startDate: null,
    },

    {
      id: "task-5",
      title: "Тренировка в зале (силовая)",
      duration: 60,
      priority: "low",
      horizon: "week",
      completed: true,
      deadline: null,
      goalId: "goal-health",
      blockedById: null,
      notes: "",
      startDate: null,
    },

    // --- МЕСЯЦ (month) ---
    {
      id: "task-6",
      title: "Спроектировать схему таблиц в Supabase",
      duration: 240, // крупная задача (>= 240 мин) — для кнопки «Разбить на шаги»
      priority: "high",
      horizon: "month",
      completed: false,
      deadline: "2026-12-28",
      goalId: "goal-pet",
      blockedById: null,
      notes: "Продумать RLS-политики и синхронизацию офлайн-очереди.",
      startDate: null,
    },

    // --- БЭКЛОГ (backlog) ---
    {
      id: "task-7",
      title: "Собрать APK через Capacitor для Android",
      duration: 360, // крупная задача (6 часов)
      priority: "low",
      horizon: "backlog",
      completed: false,
      deadline: null,
      goalId: "goal-pet",
      blockedById: null,
      notes: "",
      startDate: '2026-12-23',

    },
    {
      id: "task-8",
      title: "Почитать про CRDT и локальные базы данных",
      duration: 60,
      priority: "low",
      horizon: "backlog",
      completed: false,
      deadline: null,
      goalId: "goal-frontend",
      blockedById: null,
      notes: "",
      startDate: null,
    },
  ],
};
