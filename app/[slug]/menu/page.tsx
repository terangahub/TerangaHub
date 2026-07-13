"use client";
import { notFound } from "next/navigation";
import { use, useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, Star, MapPin, Phone } from "lucide-react";
import { getListingBySlug } from "@/lib/mock-data";
import { getLiveStatusFr } from "@/lib/utils";

const xof = (n: number) =>
  new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(n);

const dishImg = (slug: string, id: string) =>
  `https://picsum.photos/seed/${slug}-${id}-dish/300/300`;

function catIcon(name: string) {
  const n = name.toLowerCase();
  if (/grill|viande|brochet|poulet|agneau|bœuf|boeuf/.test(n)) return "🍖";
  if (/poisson|mer|fruits de mer|thiof|homard|crevette/.test(n)) return "🐟";
  if (/entrée|entree|salade/.test(n)) return "🥗";
  if (/boisson|vin|cocktail|jus/.test(n)) return "🥤";
  if (/dessert|sucr/.test(n)) return "🍰";
  if (/sauce|mijot/.test(n)) return "🥘";
  if (/accompagn|riz/.test(n)) return "🍚";
  if (/plat/.test(n)) return "🍽️";
  return "🍽️";
}

export default function FullMenuPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const listing = getListingBySlug(slug);

  const menu = listing?.menu ?? [];
  const [active, setActive] = useState(menu[0]?.id ?? "");

  // Scroll-spy: highlight the category currently in view
  useEffect(() => {
    const ids = menu.map((c) => c.id);
    const fn = () => {
      let current = ids[0] ?? "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) current = id;
      }
      setActive(current);
    };
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (!listing || listing.category !== "restaurants" || !listing.menu?.length) notFound();

  const status = getLiveStatusFr(listing.hours);
  const totalDishes = menu.reduce((n, c) => n + c.items.length, 0);

  function jump(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div style={{ maxWidth: 1040, margin: "0 auto", padding: "0 clamp(1rem,4vw,2.5rem) 4rem" }}>

      {/* ══ HEADER ═════════════════════════════════════════════ */}
      <div
        style={{
          marginTop: 12,
          borderRadius: 24,
          overflow: "hidden",
          border: "1px solid var(--c-line)",
          background: `radial-gradient(ellipse 90% 120% at 12% 0%, rgba(176,114,66,0.15) 0%, transparent 58%),
                       linear-gradient(180deg, var(--c-accent-faint) 0%, var(--c-surface) 100%)`,
          boxShadow: "var(--s-sm)",
          padding: "clamp(1.5rem,4vw,2.25rem) clamp(1.25rem,4vw,2.5rem)",
        }}
      >
        <Link
          href={`/restaurants/${listing.slug}`}
          style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12.5, color: "var(--c-text-3)", textDecoration: "none", fontWeight: 600, marginBottom: 14 }}
        >
          <ChevronLeft size={14} /> Retour à la fiche
        </Link>
        <p style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.16em", color: "var(--c-accent)", marginBottom: 8 }}>
          La Carte · {totalDishes} plats
        </p>
        <h1 style={{ fontWeight: 800, fontSize: "clamp(1.9rem,5vw,3rem)", color: "var(--c-text)", letterSpacing: "-0.03em", lineHeight: 1.05, marginBottom: 12 }}>
          {listing.name}
        </h1>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 16px" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <Star size={14} fill="var(--c-star)" style={{ color: "var(--c-star)" }} />
            <span style={{ fontWeight: 800, fontSize: 13, color: "var(--c-text-2)" }}>{listing.rating.toFixed(1)}</span>
            <span style={{ fontSize: 12.5, color: "var(--c-text-4)" }}>· {listing.reviewCount} avis</span>
          </span>
          <span style={{ color: "var(--c-line-2)" }}>·</span>
          <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: "var(--c-text-3)" }}>
            <MapPin size={12} style={{ color: "var(--c-accent)" }} /> {listing.area}
          </span>
          <span style={{ color: "var(--c-line-2)" }}>·</span>
          <span style={{ fontSize: 12.5, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: status.open ? "var(--c-green-bg)" : "var(--c-red-bg)", color: status.open ? "var(--c-green)" : "var(--c-red)" }}>
            {status.open ? "Ouvert" : "Fermé"}
          </span>
        </div>
      </div>

      {/* ══ TWO COLUMNS ════════════════════════════════════════ */}
      <div className="menu-cols" style={{ marginTop: 24 }}>

        {/* ── Left: categories ─────────────────────────────── */}
        <aside className="menu-side">
          <div style={{ background: "var(--c-surface)", borderRadius: 18, border: "1px solid var(--c-line)", boxShadow: "var(--s-xs)", padding: 10 }}>
            <p className="menu-cat-header" style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--c-text-4)", padding: "8px 10px 10px" }}>
              Catégories
            </p>
            <div className="menu-catlist">
              {menu.map((c) => {
                const on = active === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => jump(c.id)}
                    style={{
                      flexShrink: 0,
                      display: "flex", alignItems: "center", gap: 10,
                      padding: "10px 12px", borderRadius: 12,
                      cursor: "pointer", textAlign: "left",
                      border: `1px solid ${on ? "var(--c-accent-subtle)" : "transparent"}`,
                      background: on ? "var(--c-accent-faint)" : "transparent",
                      transition: "all 0.15s ease",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <span style={{ fontSize: 16 }}>{catIcon(c.name)}</span>
                    <span style={{ flex: 1, fontSize: 13.5, fontWeight: on ? 800 : 600, color: on ? "var(--c-accent)" : "var(--c-text-2)" }}>
                      {c.name}
                    </span>
                    <span className="menu-catcount" style={{ fontSize: 11, fontWeight: 700, padding: "1px 7px", borderRadius: 999, background: on ? "var(--c-accent)" : "var(--c-tint)", color: on ? "white" : "var(--c-text-4)" }}>
                      {c.items.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* ── Right: dishes ────────────────────────────────── */}
        <div>
          {menu.map((cat) => (
            <section key={cat.id} id={cat.id} style={{ scrollMarginTop: 80, marginBottom: "2.5rem" }}>
              {/* Category heading */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <span style={{ fontSize: 22 }}>{catIcon(cat.name)}</span>
                <h2 style={{ fontWeight: 800, fontSize: "clamp(1.3rem,3vw,1.6rem)", color: "var(--c-text)", letterSpacing: "-0.02em" }}>{cat.name}</h2>
                <div style={{ flex: 1, height: 1, background: "var(--c-line)" }} />
              </div>

              {/* Dish rows */}
              <div style={{ background: "var(--c-surface)", borderRadius: 18, border: "1px solid var(--c-line)", boxShadow: "var(--s-xs)", overflow: "hidden" }}>
                {cat.items.map((item, i) => {
                  const unavailable = item.available === false;
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: "flex", alignItems: "center", gap: 14,
                        padding: "14px 16px",
                        borderTop: i === 0 ? "none" : "1px solid var(--c-line)",
                        opacity: unavailable ? 0.62 : 1,
                      }}
                    >
                      {/* Thumbnail */}
                      <div style={{ width: 66, height: 66, borderRadius: 14, overflow: "hidden", flexShrink: 0, background: "var(--c-tint)", position: "relative" }}>
                        <img
                          src={item.photo || dishImg(listing.slug, item.id)}
                          alt={item.name}
                          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: unavailable ? "grayscale(0.7)" : "none" }}
                        />
                      </div>

                      {/* Name + description */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
                          <span style={{ fontWeight: 700, fontSize: 15, color: "var(--c-text)", letterSpacing: "-0.01em" }}>{item.name}</span>
                          {unavailable ? (
                            <span style={{ fontSize: 9.5, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", padding: "2px 7px", borderRadius: 4, background: "var(--c-red-bg)", color: "var(--c-red)" }}>Indisponible</span>
                          ) : item.tags?.map((t) => (
                            <span key={t} style={{ fontSize: 9.5, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", padding: "2px 7px", borderRadius: 4, background: "var(--c-accent-faint)", color: "var(--c-accent)" }}>{t}</span>
                          ))}
                        </div>
                        {item.description && (
                          <p style={{ fontSize: 12.5, color: "var(--c-text-4)", lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as const }}>
                            {item.description}
                          </p>
                        )}
                      </div>

                      {/* Price */}
                      <span style={{
                        flexShrink: 0, fontWeight: 800, fontSize: 15,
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
            </section>
          ))}

          {/* Footer CTA */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "1.75rem 1.5rem", borderRadius: 20, background: "var(--c-tint)", border: "1px solid var(--c-line)", textAlign: "center" }}>
            <p style={{ fontSize: 14, color: "var(--c-text-3)", maxWidth: "38ch", lineHeight: 1.6 }}>
              Une envie ? Appelez <strong style={{ color: "var(--c-text)" }}>{listing.name}</strong> pour réserver.
            </p>
            {listing.contact.phone && (
              <a href={`tel:${listing.contact.phone}`} style={{ display: "flex", alignItems: "center", gap: 8, padding: "11px 22px", borderRadius: 13, background: "var(--c-accent)", color: "white", fontSize: 14, fontWeight: 700, textDecoration: "none", boxShadow: "0 5px 16px rgba(176,114,66,0.28)" }}>
                <Phone size={15} /> Appeler le restaurant
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
