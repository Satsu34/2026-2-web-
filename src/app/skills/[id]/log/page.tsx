"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";

/* =========================
   utils
========================= */

function todayAsInputValue() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function fmtHMS(totalSec: number) {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/* =========================
   storage
========================= */

type DayLog = {
  skillId: string;
  date: string;       // YYYY-MM-DD
  minutes: number;
  note?: string;
  createdAt: string;  // ISO
};

const logsKey = (skillId: string) => `my-awesome-app.logs.${skillId}`;

function loadLogs(skillId: string): DayLog[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(logsKey(skillId));
  try {
    const arr = raw ? (JSON.parse(raw) as DayLog[]) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveLogs(skillId: string, logs: DayLog[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(logsKey(skillId), JSON.stringify(logs));
}

/* =========================
   page
========================= */

export default function SkillLogPage() {
  const params = useParams();
  const id = (params?.id as string) ?? "";

  // form
  const [date, setDate] = useState<string>(todayAsInputValue());
  const [minutes, setMinutes] = useState<string>("");
  const [note, setNote] = useState<string>("");

  // timer
  const [useTimer, setUseTimer] = useState<boolean>(false);
  const [running, setRunning] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const tickRef = useRef<number | null>(null);

  const elapsedMinutesRounded = useMemo(() => {
    // Stopping early still counts → 切り上げ
    return Math.ceil(elapsedSec / 60);
  }, [elapsedSec]);

  useEffect(() => {
    if (!running) {
      if (tickRef.current) window.clearInterval(tickRef.current);
      tickRef.current = null;
      return;
    }
    tickRef.current = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);

    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
      tickRef.current = null;
    };
  }, [running]);

  useEffect(() => {
    if (useTimer && elapsedSec > 0) {
      setMinutes(String(elapsedMinutesRounded));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [useTimer, elapsedMinutesRounded]);

  const stopAndFillMinutes = () => {
    setRunning(false);
    setMinutes(String(elapsedMinutesRounded));
  };

  const resetTimer = () => {
    setRunning(false);
    setElapsedSec(0);
  };

  /* =========================
     submit (SAVE HERE)
  ========================= */

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newLog: DayLog = {
      skillId: id,
      date,
      minutes: Number(minutes || 0),
      note,
      createdAt: new Date().toISOString(),
    };

    const current = loadLogs(id);
    current.push(newLog);
    saveLogs(id, current);

    // reset UI
    setNote("");
    setMinutes("");
    setUseTimer(false);
    setRunning(false);
    setElapsedSec(0);

    console.log("Saved log:", newLog);
  };

  /* =========================
     UI
  ========================= */

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto max-w-3xl px-4 py-6">
        {/* Back link */}
        <div className="mb-4">
          <Link
            href={`/skills/${encodeURIComponent(id)}`}
            className="text-sm text-slate-600 hover:text-slate-900"
          >
            ← Back to Piano
          </Link>
        </div>

        <h1 className="text-4xl font-semibold tracking-tight">Log Practice</h1>
        <p className="mt-2 text-slate-600">
          Timer is optional. Manual edits are always okay.
          <br />
          Stopping early still counts.
        </p>

        {/* Timer */}
        <details className="mt-6 rounded-xl border border-slate-200 bg-white">
          <summary className="cursor-pointer px-4 py-3 text-lg font-semibold">
            Use timer (optional)
          </summary>

          <div className="border-t border-slate-200 px-4 py-4">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={useTimer}
                onChange={(e) => {
                  const on = e.target.checked;
                  setUseTimer(on);
                  if (!on) setRunning(false);
                }}
                className="h-4 w-4"
              />
              <span>Enable timer</span>
            </label>

            <div className="mt-4 rounded-lg border bg-slate-50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm text-slate-600">Elapsed</div>
                  <div className="text-2xl font-semibold tabular-nums">
                    {fmtHMS(elapsedSec)}
                  </div>
                  <div className="mt-1 text-sm text-slate-600">
                    Minutes (rounded):{" "}
                    <span className="font-medium text-slate-900">
                      {elapsedMinutesRounded}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!useTimer || running}
                    onClick={() => setRunning(true)}
                    className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
                  >
                    Start
                  </button>
                  <button
                    type="button"
                    disabled={!useTimer || !running}
                    onClick={stopAndFillMinutes}
                    className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
                  >
                    Stop & Fill Minutes
                  </button>
                  <button
                    type="button"
                    disabled={!useTimer || elapsedSec === 0}
                    onClick={resetTimer}
                    className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <p className="mt-3 text-sm text-slate-600">
                Tip: You can still manually edit Minutes below.
              </p>
            </div>
          </div>
        </details>

        {/* Log form */}
        <div className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-semibold">Your Log</h2>

          <form onSubmit={onSubmit} className="mt-5 space-y-5">
            <div>
              <label className="block text-sm font-medium">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-2 w-full rounded-lg border px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium">Minutes</label>
              <input
                type="number"
                min={0}
                placeholder="How long did you practice?"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                className="mt-2 w-full rounded-lg border px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium">Note (optional)</label>
              <textarea
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Anything you want to remember?"
                className="mt-2 w-full rounded-lg border px-3 py-2"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Log it
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
