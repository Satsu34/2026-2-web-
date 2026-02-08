// src/lib/storage.ts
export type Goal = {
  title: string;
  unitType: "time" | "count";
  targetTotal: number;      // timeなら「分」
  deadlineISO: string;      // yyyy-mm-dd
};

export type DayLog = {
  dateISO: string;          // yyyy-mm-dd
  amount: number;           // timeなら「分」
};

const KEY_GOAL = "rt_goal_v1";
const KEY_LOGS = "rt_logs_v1";

export function loadGoal(): Goal | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(KEY_GOAL);
  return raw ? (JSON.parse(raw) as Goal) : null;
}

export function saveGoal(goal: Goal) {
  localStorage.setItem(KEY_GOAL, JSON.stringify(goal));
}

export function loadLogs(): DayLog[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(KEY_LOGS);
  return raw ? (JSON.parse(raw) as DayLog[]) : [];
}

export function saveLogs(logs: DayLog[]) {
  localStorage.setItem(KEY_LOGS, JSON.stringify(logs));
}

export function todayISO(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
