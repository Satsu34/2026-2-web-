// src/lib/quota.ts
export type UnitType = "time" | "count";

export function daysLeftIncludingToday(deadlineISO: string, today = new Date()): number {
  const d = new Date(deadlineISO);
  const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const d0 = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.floor((d0.getTime() - t0.getTime()) / (24 * 60 * 60 * 1000));
  return Math.max(diffDays + 1, 1);
}

export function calcQuota(params: {
  targetTotal: number;
  doneTotal: number;
  doneToday: number;
  deadlineISO: string;
}) {
  const gap = Math.max(params.targetTotal - params.doneTotal, 0);
  const daysLeft = daysLeftIncludingToday(params.deadlineISO);
  const todayQuota = Math.ceil(gap / daysLeft);
  const remainingToday = Math.max(todayQuota - params.doneToday, 0);

  return { gap, daysLeft, todayQuota, remainingToday };
}
