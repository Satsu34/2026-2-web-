"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";

type DayLog = {
  date: string; // YYYY-MM-DD
  minutes: number;
  note?: string;
  createdAt?: string; // ISO
};

type Goal = {
  targetMinutes: number; // optional goal (minutes)
};

function logsKey(skillId: string) {
  return `my-awesome-app.logs.${skillId}`;
}
function goalKey(skillId: string) {
  return `my-awesome-app.goal.${skillId}`;
}

function safeParseJSON<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadLogs(skillId: string): DayLog[] {
  if (typeof window === "undefined") return [];
  const arr = safeParseJSON<DayLog[]>(localStorage.getItem(logsKey(skillId)), []);
  // defensive normalize
  return arr
    .filter((x) => x && typeof x.date === "string")
    .map((x) => ({
      date: x.date,
      minutes: Number(x.minutes || 0),
      note: x.note ?? "",
      createdAt: x.createdAt,
    }));
}

function loadGoal(skillId: string): Goal | null {
  if (typeof window === "undefined") return null;
  const g = safeParseJSON<Goal | null>(localStorage.getItem(goalKey(skillId)), null);
  if (!g) return null;
  const targetMinutes = Number((g as any).targetMinutes || 0);
  if (!Number.isFinite(targetMinutes) || targetMinutes <= 0) return null;
  return { targetMinutes };
}

function saveGoal(skillId: string, goal: Goal | null) {
  if (typeof window === "undefined") return;
  if (!goal) {
    localStorage.removeItem(goalKey(skillId));
    return;
  }
  localStorage.setItem(goalKey(skillId), JSON.stringify(goal));
}

function todayISO() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function addDays(iso: string, delta: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const base = new Date(y, m - 1, d);
  base.setDate(base.getDate() + delta);
  const yyyy = base.getFullYear();
  const mm = String(base.getMonth() + 1).padStart(2, "0");
  const dd = String(base.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatNiceDate(iso: string) {
  // Example: Feb 8, 2026
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function deleteLog(skillId: string, createdAt: string) {
  if (typeof window === "undefined") return;

  const raw = localStorage.getItem(logsKey(skillId));
  if (!raw) return;

  try {
    const logs = JSON.parse(raw) as DayLog[];
    const filtered = logs.filter(
      (l) => l.createdAt !== createdAt
    );
    localStorage.setItem(logsKey(skillId), JSON.stringify(filtered));
  } catch {
    // 何もしない（壊れたデータでも落とさない）
  }
}

export default function SkillPage() {
  const params = useParams();
  const id = (params?.id as string) ?? "";

  const [logs, setLogs] = useState<DayLog[]>([]);
  const [goal, setGoal] = useState<Goal | null>(null);

  // goal edit UI state
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalMinutesInput, setGoalMinutesInput] = useState<string>("");

  useEffect(() => {
    // initial load
    setLogs(loadLogs(id));
    setGoal(loadGoal(id));

    // if log page updates in another tab, reflect
    const onStorage = (e: StorageEvent) => {
      if (!e.key) return;
      if (e.key === logsKey(id)) setLogs(loadLogs(id));
      if (e.key === goalKey(id)) setGoal(loadGoal(id));
    };
    window.addEventListener("storage", onStorage);

    // also refresh when user comes back (same tab) — simple interval is overkill,
    // but focus event works well.
    const onFocus = () => {
      setLogs(loadLogs(id));
      setGoal(loadGoal(id));
    };
    window.addEventListener("focus", onFocus);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocus);
    };
  }, [id]);

  const totalMinutes = useMemo(() => logs.reduce((sum, x) => sum + (Number(x.minutes) || 0), 0), [logs]);

  const goalStatus = useMemo(() => {
    if (!goal) return null;
    const remaining = Math.max(0, goal.targetMinutes - totalMinutes);
    const done = Math.max(0, totalMinutes - goal.targetMinutes);
    return { remaining, done };
  }, [goal, totalMinutes]);

  // last 14 days series (today inclusive)
  const last14 = useMemo(() => {
    const end = todayISO();
    const days = Array.from({ length: 14 }, (_, i) => addDays(end, -(13 - i))); // older -> newer
    const map = new Map<string, number>();
    for (const l of logs) {
      map.set(l.date, (map.get(l.date) || 0) + (Number(l.minutes) || 0));
    }
    const points = days.map((d) => ({ date: d, minutes: map.get(d) || 0 }));
    const max = Math.max(1, ...points.map((p) => p.minutes));
    return { points, max };
  }, [logs]);

  const recentLogs = useMemo(() => {
    const arr = [...logs];
    // sort by date desc, then createdAt desc
    arr.sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      const ac = a.createdAt || "";
      const bc = b.createdAt || "";
      return ac < bc ? 1 : ac > bc ? -1 : 0;
    });
    return arr.slice(0, 20);
  }, [logs]);

  const onSaveGoal = () => {
    const n = Number(goalMinutesInput);
    if (!Number.isFinite(n) || n <= 0) {
      // treat as remove
      saveGoal(id, null);
      setGoal(null);
      setEditingGoal(false);
      setGoalMinutesInput("");
      return;
    }
    const g: Goal = { targetMinutes: Math.floor(n) };
    saveGoal(id, g);
    setGoal(g);
    setEditingGoal(false);
  };

  const onClearGoal = () => {
    saveGoal(id, null);
    setGoal(null);
    setEditingGoal(false);
    setGoalMinutesInput("");
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto max-w-4xl px-4 py-6">
        <div className="mb-4">
          <Link href="/skills" className="text-sm text-slate-600 hover:text-slate-900">
            ← Back to Skills
          </Link>
        </div>

        <h1 className="text-2xl font-semibold">{id ? id[0].toUpperCase() + id.slice(1) : "Skill"}</h1>

        {/* Total */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="text-center text-xs text-slate-500">Total Practiced</div>
          <div className="mt-1 text-center text-4xl font-semibold tabular-nums">{totalMinutes}</div>
          <div className="mt-1 text-center text-sm text-slate-600">min</div>
          <div className="mt-2 text-center text-xs text-slate-500">
            Showing as minutes over last 14+ days.
          </div>
        </div>

        {/* Goal */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold">Optional goal</div>
              <div className="mt-1 text-sm text-slate-600">Set a target minutes goal (optional).</div>
            </div>

            {!editingGoal ? (
              <button
                type="button"
                onClick={() => {
                  setEditingGoal(true);
                  setGoalMinutesInput(String(goal?.targetMinutes ?? ""));
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50"
              >
                {goal ? "Edit" : "Set goal"}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onSaveGoal}
                  className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingGoal(false)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {editingGoal && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <input
                type="number"
                min={0}
                placeholder="e.g. 1000"
                value={goalMinutesInput}
                onChange={(e) => setGoalMinutesInput(e.target.value)}
                className="w-48 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-400"
              />
              <button
                type="button"
                onClick={onClearGoal}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50"
              >
                Remove goal
              </button>
              <div className="text-xs text-slate-500">Enter 0/blank to remove.</div>
            </div>
          )}

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="text-xs text-slate-500">Goal (optional)</div>
              <div className="mt-1 text-sm font-semibold tabular-nums">
                {goal ? `${goal.targetMinutes} min` : "Not set"}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-4">
              <div className="text-xs text-slate-500">Remaining</div>
              <div className="mt-1 text-sm font-semibold tabular-nums">
                {goalStatus ? `${goalStatus.remaining} min` : "—"}
              </div>
            </div>
          </div>

          <div className="mt-3 text-xs text-slate-500">
            If you want: +5 minutes/day (optional)
          </div>
        </div>

        {/* Last 14 days chart */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="text-lg font-semibold">Last 14 Days</div>

          <div className="mt-4 flex h-40 items-end gap-2">
            {last14.points.map((p) => {
              // scale to chart height (0..100%)
              const pct = (p.minutes / last14.max) * 100;
              const h = clamp(pct, 0, 100);
              return (
                <div key={p.date} className="flex w-full flex-col items-center justify-end">
                  <div
                    title={`${p.date}: ${p.minutes} min`}
                    className="w-full rounded-md bg-slate-900"
                    style={{ height: `${h}%` }}
                  />
                  <div className="mt-2 text-[10px] text-slate-500">
                    {Number(p.date.slice(-2))} {/* day */}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-2 text-xs text-slate-500">Gaps are normal. Rest counts too.</div>
        </div>

        {/* Recent logs */}
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="text-lg font-semibold">Recent Logs</div>
            <Link
              href={`/skills/${encodeURIComponent(id)}/log`}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-50"
            >
              + Log Practice
            </Link>
          </div>

          <div className="mt-4">
            {recentLogs.length === 0 ? (
              <div className="text-sm text-slate-600">You don&apos;t have to log everything.</div>
            ) : (
              <div className="divide-y divide-slate-200">
                {recentLogs.map((l, idx) => (
                  <div key={`${l.date}-${l.createdAt || idx}`} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-semibold">{formatNiceDate(l.date)}</div>
                        <div className="mt-1 text-sm text-slate-600">{l.note || "—"}</div>
                      </div>
                      <div className="text-sm font-semibold tabular-nums">{l.minutes} min</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Debug hint (optional) */}
        <div className="mt-4 text-xs text-slate-400">
          Tip: If the chart doesn&apos;t change after logging, refresh the page once.
        </div>
      </div>
    </div>
  );
}
