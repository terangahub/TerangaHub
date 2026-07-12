"use client";
import type { WeeklyHours } from "@/lib/types";
import { getLiveStatusFr, DAY_LABELS_FR } from "@/lib/utils";

const ORDER = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"] as const;
const TODAY = ORDER[(new Date().getDay() + 6) % 7];

export default function HoursTable({ hours }: { hours: WeeklyHours }) {
  const status = getLiveStatusFr(hours);

  return (
    <div>
      {/* Live status bar */}
      <div
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "14px 18px", borderRadius: 16, marginBottom: 12,
          background: status.open ? "var(--c-green-bg)" : "var(--c-red-bg)",
          border: `1px solid ${status.open ? "var(--c-green)" : "var(--c-red)"}22`,
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 800, color: status.open ? "var(--c-green)" : "var(--c-red)" }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: status.open ? "var(--c-green)" : "var(--c-red)", boxShadow: `0 0 8px ${status.open ? "var(--c-green)" : "var(--c-red)"}` }} />
          {status.open ? "Ouvert maintenant" : "Fermé"}
        </span>
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--c-text-3)" }}>{status.text}</span>
      </div>

      {/* Weekly list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {ORDER.map((day) => {
          const dh = hours[day];
          const isToday = day === TODAY;
          return (
            <div
              key={day}
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "11px 16px", borderRadius: 12,
                background: isToday ? "var(--c-accent-faint)" : "transparent",
                border: `1px solid ${isToday ? "var(--c-accent-subtle)" : "transparent"}`,
              }}
            >
              <span style={{ fontSize: 13, fontWeight: isToday ? 800 : 500, color: isToday ? "var(--c-accent)" : "var(--c-text-2)" }}>
                {DAY_LABELS_FR[day]}
                {isToday && <span style={{ fontSize: 10, fontWeight: 700, marginLeft: 8, opacity: 0.8 }}>aujourd'hui</span>}
              </span>
              <span style={{
                fontSize: 13,
                fontWeight: isToday ? 700 : 500,
                color: dh.closed ? "var(--c-text-4)" : isToday ? "var(--c-accent)" : "var(--c-text-2)",
              }}>
                {dh.closed ? "Fermé" : `${dh.open} – ${dh.close}`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
