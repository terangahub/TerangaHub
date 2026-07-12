"use client";
import { useState, useMemo } from "react";
import { List, LayoutGrid } from "lucide-react";
import type { Category, Listing } from "@/lib/types";
import { getDistanceKm, isOpenNow, DAKAR_CENTER } from "@/lib/utils";
import ListingCard from "@/components/ui/ListingCard";

type Sort = "nearest" | "top_rated" | "open_now";

const META: Record<Category, { label: string; icon: string; description: string; color: string }> = {
  restaurants: {
    label: "Restaurants",
    icon: "🍽️",
    description: "The best places to eat in Dakar — from street food to fine dining.",
    color: "rgba(176,94,58,0.08)",
  },
  hotels: {
    label: "Hotels",
    icon: "🏨",
    description: "From boutique guesthouses to ocean-view luxury suites.",
    color: "rgba(58,100,176,0.07)",
  },
  activities: {
    label: "Activities",
    icon: "🎨",
    description: "Workshops, cinema, surf and everything worth doing in Dakar.",
    color: "rgba(130,58,176,0.07)",
  },
};

const SORT_OPTIONS: { k: Sort; l: string }[] = [
  { k: "nearest",   l: "Nearest"   },
  { k: "top_rated", l: "Top rated" },
  { k: "open_now",  l: "Open first"},
];

export default function CategoryPage({ category, listings }: { category: Category; listings: Listing[] }) {
  const { label, icon, description, color } = META[category];
  const [sort, setSort]         = useState<Sort>("nearest");
  const [openOnly, setOpenOnly] = useState(false);
  const [view, setView]         = useState<"grid" | "list">("grid");

  const sorted = useMemo(() => {
    let items = openOnly ? listings.filter((l) => isOpenNow(l.hours)) : [...listings];
    if (sort === "nearest")   items.sort((a, b) => getDistanceKm(DAKAR_CENTER, a.coordinates) - getDistanceKm(DAKAR_CENTER, b.coordinates));
    if (sort === "top_rated") items.sort((a, b) => b.rating - a.rating);
    if (sort === "open_now")  items.sort((a, b) => (isOpenNow(b.hours) ? 1 : 0) - (isOpenNow(a.hours) ? 1 : 0));
    return items;
  }, [listings, sort, openOnly]);

  const [hero, ...rest] = sorted;

  /* ── Pill helper ─────────────────────────────────────────── */
  function Pill({
    active, onClick, children,
  }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
    return (
      <button
        onClick={onClick}
        style={{
          flexShrink: 0,
          padding: "7px 16px",
          borderRadius: 999,
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
          border: `1.5px solid ${active ? "var(--c-accent)" : "var(--c-line)"}`,
          background: active ? "var(--c-accent)" : "var(--c-surface)",
          color: active ? "white" : "var(--c-text-3)",
          transition: "all 0.15s ease",
        }}
      >
        {children}
      </button>
    );
  }

  return (
    <div>
      {/* ── Page header ──────────────────────────────────────── */}
      <div
        style={{
          background: `radial-gradient(ellipse 80% 100% at 10% 50%, ${color} 0%, transparent 60%), var(--c-bg)`,
          padding: "clamp(2.5rem, 5vw, 4rem) var(--page-x) 0",
        }}
      >
        <div className="page-wrap">
          {/* Icon + title */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.875rem", marginBottom: "0.625rem" }}>
            <span style={{ fontSize: "2.25rem", lineHeight: 1 }} aria-hidden>{icon}</span>
            <h1
              className="font-bold tracking-tight"
              style={{ fontSize: "clamp(1.75rem, 4vw, 2.75rem)", color: "var(--c-text)", lineHeight: 1.1 }}
            >
              {label}
            </h1>
          </div>

          <p style={{ fontSize: 15, color: "var(--c-text-3)", marginBottom: "2rem", maxWidth: "52ch" }}>
            {description}
          </p>

          {/* Filters — part of the header, no separate band */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              overflowX: "auto",
              paddingBottom: "1.5rem",
              msOverflowStyle: "none",
              scrollbarWidth: "none",
            }}
          >
            {/* Sort pills */}
            {SORT_OPTIONS.map(({ k, l }) => (
              <Pill key={k} active={sort === k} onClick={() => setSort(k)}>{l}</Pill>
            ))}

            {/* Open now toggle */}
            <button
              onClick={() => setOpenOnly((v) => !v)}
              style={{
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 16px",
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                border: `1.5px solid ${openOnly ? "var(--c-green)" : "var(--c-line)"}`,
                background: openOnly ? "var(--c-green-bg)" : "var(--c-surface)",
                color: openOnly ? "var(--c-green)" : "var(--c-text-3)",
                transition: "all 0.15s ease",
              }}
            >
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: openOnly ? "var(--c-green)" : "var(--c-text-4)", flexShrink: 0 }} />
              Open now
            </button>

            {/* Spacer */}
            <div style={{ flex: 1, minWidth: 8 }} />

            {/* Count */}
            <span style={{ fontSize: 12, color: "var(--c-text-4)", flexShrink: 0, whiteSpace: "nowrap" }}>
              {sorted.length} place{sorted.length !== 1 ? "s" : ""}
            </span>

            {/* View toggle */}
            <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
              {([{ v: "grid" as const, I: LayoutGrid }, { v: "list" as const, I: List }]).map(({ v, I }) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  aria-label={`${v} view`}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    border: "none",
                    background: view === v ? "var(--c-accent-subtle)" : "transparent",
                    color: view === v ? "var(--c-accent)" : "var(--c-text-4)",
                    transition: "all 0.15s ease",
                  }}
                >
                  <I size={14} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Thin line separator */}
      <div style={{ borderTop: "1px solid var(--c-line)" }} />

      {/* ── Results ───────────────────────────────────────────── */}
      <div
        className="page-wrap page-pad"
        style={{ paddingTop: "2.5rem", paddingBottom: "5rem" }}
      >
        {sorted.length === 0 ? (
          <div style={{ textAlign: "center", paddingTop: "6rem", paddingBottom: "6rem" }}>
            <p style={{ fontSize: 40, marginBottom: 16 }}>🌿</p>
            <p style={{ fontWeight: 700, fontSize: 18, color: "var(--c-text)", marginBottom: 6 }}>Nothing matches</p>
            <p style={{ fontSize: 14, color: "var(--c-text-3)", marginBottom: 24 }}>Try removing the "Open now" filter</p>
            <button
              onClick={() => { setOpenOnly(false); setSort("nearest"); }}
              style={{ padding: "10px 24px", borderRadius: 999, background: "var(--c-accent)", color: "white", fontWeight: 600, fontSize: 14, border: "none", cursor: "pointer" }}
            >
              Clear filters
            </button>
          </div>
        ) : view === "list" ? (
          <div style={{ maxWidth: 600, margin: "0 auto" }}>
            {sorted.map((l) => <ListingCard key={l.id} listing={l} variant="compact" />)}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {hero && <ListingCard listing={hero} variant="wide" />}
            {rest.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1.25rem" }}>
                {rest.map((l) => <ListingCard key={l.id} listing={l} />)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
