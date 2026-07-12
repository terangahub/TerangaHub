"use client";
import { useState } from "react";
import type { MenuCategory } from "@/lib/types";

const xof = (n: number) =>
  new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(n);

export default function MenuSection({ menu }: { menu: MenuCategory[] }) {
  const [active, setActive] = useState(menu[0]?.id ?? "");
  const cat = menu.find((c) => c.id === active) ?? menu[0];

  return (
    <div>
      {/* Category pills */}
      <div style={{ display: "flex", gap: 8, overflowX: "auto", msOverflowStyle: "none", scrollbarWidth: "none", marginBottom: 22, paddingBottom: 2 }}>
        {menu.map((c) => {
          const on = active === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setActive(c.id)}
              style={{
                flexShrink: 0, padding: "8px 18px", borderRadius: 999,
                fontSize: 13, fontWeight: 700, cursor: "pointer",
                border: `1.5px solid ${on ? "var(--c-accent)" : "var(--c-line)"}`,
                background: on ? "var(--c-accent)" : "var(--c-surface)",
                color: on ? "white" : "var(--c-text-3)",
                boxShadow: on ? "0 4px 12px rgba(176,114,66,0.24)" : "none",
                transition: "all 0.18s ease",
              }}
            >
              {c.name}
            </button>
          );
        })}
      </div>

      {/* Items — elegant menu rows */}
      <div>
        {cat?.items.map((item, i) => {
          const unavailable = item.available === false;
          return (
            <div
              key={item.id}
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 12,
                padding: "16px 0",
                borderTop: i === 0 ? "none" : "1px solid var(--c-line)",
                opacity: unavailable ? 0.55 : 1,
              }}
            >
              {/* Left: name + description */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontWeight: 700, fontSize: 15.5, color: "var(--c-text)", letterSpacing: "-0.01em" }}>
                    {item.name}
                  </span>
                  {unavailable ? (
                    <span style={{ fontSize: 9.5, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", padding: "2px 7px", borderRadius: 4, background: "var(--c-red-bg)", color: "var(--c-red)" }}>
                      Indisponible
                    </span>
                  ) : item.tags?.map((t) => (
                    <span key={t} style={{ fontSize: 9.5, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", padding: "2px 7px", borderRadius: 4, background: "var(--c-accent-faint)", color: "var(--c-accent)" }}>
                      {t}
                    </span>
                  ))}
                </div>
                {item.description && (
                  <p style={{ fontSize: 13, color: "var(--c-text-4)", lineHeight: 1.5, marginTop: 4, maxWidth: "46ch" }}>
                    {item.description}
                  </p>
                )}
              </div>

              {/* Dotted leader */}
              <div style={{ flex: "0 1 40px", minWidth: 16, borderBottom: "1.5px dotted var(--c-line-2)", transform: "translateY(-4px)" }} />

              {/* Price */}
              <span style={{
                flexShrink: 0,
                fontWeight: 800, fontSize: 15.5,
                color: unavailable ? "var(--c-text-4)" : "var(--c-accent)",
                textDecoration: unavailable ? "line-through" : "none",
                whiteSpace: "nowrap",
              }}>
                {xof(item.price)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
