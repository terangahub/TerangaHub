"use client";
import type { WeeklyHours } from "@/lib/types";
import { isOpenNow, getTodayHours } from "@/lib/utils";

interface Props { hours: WeeklyHours; showHours?: boolean; size?: "sm" | "md"; }

export default function OpenBadge({ hours, showHours = false, size = "sm" }: Props) {
  const open = isOpenNow(hours);
  return (
    <span
      className="inline-flex items-center gap-1.5 font-semibold rounded-full px-2.5 py-0.5"
      style={{
        fontSize: size === "md" ? "0.8125rem" : "0.6875rem",
        background: open ? "var(--c-green-bg)" : "var(--c-red-bg)",
        color: open ? "var(--c-green)" : "var(--c-red)",
      }}
    >
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: open ? "var(--c-green)" : "var(--c-red)" }} />
      {open ? "Open now" : "Closed"}
      {showHours && <span className="font-normal opacity-70">· {getTodayHours(hours)}</span>}
    </span>
  );
}
