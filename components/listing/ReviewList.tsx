"use client";
import { useState } from "react";
import { Star, PenLine, ThumbsUp } from "lucide-react";
import type { Review } from "@/lib/types";

const AVATARS_BG = ["#C8622A","#7C6B5A","#4A7C6F","#8B5E83","#5A7A9C","#9C7A3A"];

export default function ReviewList({ reviews, avgRating }: { reviews: Review[]; avgRating: number }) {
  const [sort, setSort]           = useState<"recent" | "highest" | "lowest">("recent");
  const [composing, setComposing] = useState(false);
  const [myRating, setMyRating]   = useState(0);
  const [hoveredStar, setHoveredStar] = useState(0);

  const sorted = [...reviews].sort((a, b) => {
    if (sort === "recent")  return new Date(b.date).getTime() - new Date(a.date).getTime();
    if (sort === "highest") return b.rating - a.rating;
    return a.rating - b.rating;
  });

  const dist = [5,4,3,2,1].map((s) => ({
    s, n: reviews.filter((r) => Math.round(r.rating) === s).length,
  }));
  const maxN = Math.max(...dist.map((d) => d.n), 1);

  return (
    <div>
      {/* ── Summary ─────────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          gap: 24,
          alignItems: "center",
          padding: "20px 24px",
          borderRadius: 20,
          background: "var(--c-tint)",
          border: "1px solid var(--c-line)",
          marginBottom: 24,
          flexWrap: "wrap",
        }}
      >
        {/* Big number */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 80 }}>
          <span style={{ fontWeight: 800, fontSize: 52, lineHeight: 1, color: "var(--c-text)", letterSpacing: "-0.03em" }}>
            {avgRating.toFixed(1)}
          </span>
          <div style={{ display: "flex", gap: 2, marginTop: 4 }}>
            {[1,2,3,4,5].map((s) => (
              <Star key={s} size={13} fill={s <= Math.round(avgRating) ? "var(--c-star)" : "none"} style={{ color: s <= Math.round(avgRating) ? "var(--c-star)" : "var(--c-line-2)" }} />
            ))}
          </div>
          <span style={{ fontSize: 11, color: "var(--c-text-4)", marginTop: 4 }}>{reviews.length} avis</span>
        </div>

        {/* Breakdown bars */}
        <div style={{ flex: 1, minWidth: 160, display: "flex", flexDirection: "column", gap: 5 }}>
          {dist.map(({ s, n }) => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 11, color: "var(--c-text-4)", width: 10, textAlign: "right", flexShrink: 0 }}>{s}</span>
              <Star size={9} fill="var(--c-star)" style={{ color: "var(--c-star)", flexShrink: 0 }} />
              <div style={{ flex: 1, height: 5, borderRadius: 999, background: "var(--c-line-2)", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${(n / maxN) * 100}%`, background: "var(--c-accent)", borderRadius: 999, transition: "width 0.6s ease" }} />
              </div>
              <span style={{ fontSize: 10, color: "var(--c-text-4)", width: 12, flexShrink: 0 }}>{n}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Toolbar ─────────────────────────────────────── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 6 }}>
          {(["recent","highest","lowest"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              style={{
                padding: "7px 14px", borderRadius: 999, fontSize: 12, fontWeight: 600, cursor: "pointer",
                border: `1.5px solid ${sort === s ? "var(--c-accent)" : "var(--c-line)"}`,
                background: sort === s ? "var(--c-accent)" : "var(--c-surface)",
                color: sort === s ? "white" : "var(--c-text-3)",
                transition: "all 0.15s ease",
              }}
            >
              {s === "recent" ? "Récents" : s === "highest" ? "Meilleurs" : "Moins bons"}
            </button>
          ))}
        </div>
        <button
          onClick={() => setComposing((v) => !v)}
          style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 18px", borderRadius: 999, background: "var(--c-accent)", color: "white", fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer", boxShadow: "var(--s-sm)", transition: "opacity 0.15s ease" }}
        >
          <PenLine size={13} /> Écrire un avis
        </button>
      </div>

      {/* ── Composer ────────────────────────────────────── */}
      {composing && (
        <div
          className="anim-scale-in"
          style={{ padding: 20, borderRadius: 20, background: "var(--c-surface)", border: "1px solid var(--c-line)", boxShadow: "var(--s-md)", marginBottom: 20 }}
        >
          <p style={{ fontWeight: 700, fontSize: 15, color: "var(--c-text)", marginBottom: 14 }}>Votre avis</p>
          <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
            {[1,2,3,4,5].map((s) => (
              <button
                key={s}
                onClick={() => setMyRating(s)}
                onMouseEnter={() => setHoveredStar(s)}
                onMouseLeave={() => setHoveredStar(0)}
                style={{ background: "none", border: "none", cursor: "pointer", padding: 2, transition: "transform 0.1s ease" }}
              >
                <Star
                  size={28}
                  fill={s <= (hoveredStar || myRating) ? "var(--c-star)" : "none"}
                  style={{ color: s <= (hoveredStar || myRating) ? "var(--c-star)" : "var(--c-line-2)", transition: "all 0.1s ease" }}
                />
              </button>
            ))}
          </div>
          <textarea
            placeholder="Partagez votre expérience…"
            rows={3}
            style={{ width: "100%", background: "var(--c-tint)", border: "1.5px solid var(--c-line)", borderRadius: 12, padding: "12px 14px", fontSize: 14, color: "var(--c-text)", outline: "none", resize: "none", lineHeight: 1.6, fontFamily: "inherit" }}
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }}>
            <button onClick={() => setComposing(false)} style={{ padding: "8px 18px", borderRadius: 999, fontSize: 13, color: "var(--c-text-3)", background: "none", border: "none", cursor: "pointer" }}>
              Annuler
            </button>
            <button onClick={() => setComposing(false)} style={{ padding: "9px 20px", borderRadius: 999, fontSize: 13, fontWeight: 700, color: "white", background: "var(--c-accent)", border: "none", cursor: "pointer" }}>
              Publier
            </button>
          </div>
        </div>
      )}

      {/* ── Review cards ─────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {sorted.map((r, i) => (
          <div
            key={r.id}
            className="anim-fade-up"
            style={{
              animationDelay: `${i * 0.04}s`,
              display: "flex",
              flexDirection: "column",
              padding: 20,
              borderRadius: 20,
              background: "var(--c-surface)",
              border: "1px solid var(--c-line)",
              boxShadow: "var(--s-xs)",
              position: "relative",
            }}
          >
            {/* Opening quote */}
            <div
              style={{
                fontSize: 64,
                lineHeight: 1,
                color: "var(--c-accent)",
                opacity: 0.12,
                fontFamily: "var(--font-display-stack)",
                position: "absolute",
                top: 10,
                left: 18,
                userSelect: "none",
              }}
            >
              "
            </div>

            {/* Stars */}
            <div style={{ display: "flex", gap: 2, marginBottom: 10, position: "relative" }}>
              {[1,2,3,4,5].map((s) => (
                <Star key={s} size={13} fill={s <= r.rating ? "var(--c-star)" : "none"} style={{ color: s <= r.rating ? "var(--c-star)" : "var(--c-line-2)" }} />
              ))}
            </div>

            {/* Review text */}
            <p style={{ fontSize: 14, color: "var(--c-text-2)", lineHeight: 1.65, flex: 1, position: "relative" }}>
              {r.text}
            </p>

            {/* Author footer */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--c-line)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                <div style={{
                  width: 34, height: 34, borderRadius: "50%",
                  background: AVATARS_BG[i % AVATARS_BG.length],
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 13, fontWeight: 800, color: "white", flexShrink: 0,
                }}>
                  {r.authorName[0]}
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 13, color: "var(--c-text)", lineHeight: 1.2 }}>{r.authorName}</p>
                  <p style={{ fontSize: 11, color: "var(--c-text-4)", marginTop: 2 }}>
                    {new Date(r.date).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}
                  </p>
                </div>
              </div>
              <button style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--c-text-4)", background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                <ThumbsUp size={10} /> {r.helpful}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
