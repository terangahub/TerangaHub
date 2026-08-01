"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Listing } from "@/lib/types";
import { listings, getFeaturedListings, getNewListings, getListingsByCategory } from "@/lib/mock-data";
import { sortByDistance, DAKAR_CENTER, isOpenNow } from "@/lib/utils";
import ListingCard from "@/components/ui/ListingCard";
import SkeletonCard from "@/components/ui/SkeletonCard";

/* ── Section header ─────────────────────────────────────────── */
function SectionHead({ label, href }: { label: string; href?: string }) {
  return (
    <div className="flex items-end justify-between" style={{ marginBottom: "1.5rem" }}>
      <h2 className="ts-display" style={{ fontSize: "clamp(1.25rem, 2vw, 1.625rem)", color: "var(--c-text)" }}>{label}</h2>
      {href && (
        <Link
          href={href}
          className="flex items-center gap-1 text-[13px] font-semibold transition-opacity hover:opacity-70"
          style={{ color: "var(--c-accent)" }}
        >
          Voir tout <ArrowRight size={13} />
        </Link>
      )}
    </div>
  );
}


/* ── Horizontal rail ─────────────────────────────────────────── */
function Rail({ items, label, href, userCoords }: {
  items: Listing[];
  label: string;
  href?: string;
  userCoords?: { lat: number; lng: number };
}) {
  return (
    <section>
      <SectionHead label={label} href={href} />
      <div
        className="flex gap-4 overflow-x-auto no-scrollbar pb-1"
        style={{ marginLeft: "calc(-1 * var(--page-x))", marginRight: "calc(-1 * var(--page-x))", paddingLeft: "var(--page-x)", paddingRight: "var(--page-x)" }}
      >
        {items.map((l) => (
          <div key={l.id} className="flex-shrink-0 w-[220px] sm:w-[260px]">
            <ListingCard listing={l} userCoords={userCoords} />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── Main ────────────────────────────────────────────────────── */
export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 700);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (p) => setUserCoords({ lat: p.coords.latitude, lng: p.coords.longitude }),
        () => setUserCoords(DAKAR_CENTER)
      );
    } else setUserCoords(DAKAR_CENTER);
    return () => clearTimeout(t);
  }, []);

  function search(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  const featured  = getFeaturedListings();
  const newest    = getNewListings();
  const openNow   = listings.filter((l) => isOpenNow(l.hours));
  const nearby    = userCoords ? sortByDistance(listings, userCoords) : listings;

  return (
    <div>
      {/* ══ HERO ═══════════════════════════════════════════════ */}
      <section
        className="anim-fade-in"
        style={{
          position: "relative",
          overflow: "hidden",
          background: `
            radial-gradient(ellipse 90% 70% at 15% 60%, color-mix(in srgb, var(--c-accent) 9%, transparent) 0%, transparent 55%),
            radial-gradient(ellipse 70% 90% at 85% 10%, color-mix(in srgb, var(--c-accent) 6%, transparent) 0%, transparent 55%),
            var(--c-bg)
          `,
          padding: "clamp(3.5rem, 8vw, 7rem) var(--page-x) clamp(2.75rem, 6vw, 5.5rem)",
        }}
      >
        <div className="page-wrap" style={{ position: "relative" }}>
          {/* Location pill */}
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium anim-fade-up"
            style={{ background: "var(--c-surface)", color: "var(--c-text-3)", boxShadow: "var(--s-xs)", border: "1px solid var(--c-line)", marginBottom: "1.75rem" }}
          >
            <MapPin size={11} style={{ color: "var(--c-accent)" }} />
            Dakar, Sénégal
          </div>

          {/* Headline */}
          <h1
            className="ts-display anim-fade-up anim-delay-1"
            style={{
              fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
              lineHeight: 1.06,
              color: "var(--c-text)",
              maxWidth: "15ch",
              marginBottom: "1.25rem",
            }}
          >
            De quoi avez-vous{" "}
            <span style={{ color: "var(--c-accent)", fontStyle: "italic" }}>envie&nbsp;?</span>
          </h1>

          <p
            className="text-[16px] sm:text-[18px] leading-relaxed anim-fade-up anim-delay-2"
            style={{ color: "var(--c-text-3)", maxWidth: "42ch", marginBottom: "2.5rem" }}
          >
            Les meilleures adresses de Dakar - menus, horaires et avis, toujours à jour.
          </p>

          {/* Search bar */}
          <form onSubmit={search} className="anim-fade-up anim-delay-3" style={{ display: "flex", maxWidth: 520 }}>
            <label
              className="flex flex-1 items-center gap-3 px-5 py-4 cursor-text transition-all duration-200 group-focus-within:shadow-md"
              style={{
                background: "var(--c-surface)",
                border: "1.5px solid var(--c-line-2)",
                borderRight: "none",
                borderRadius: "var(--r-xl) 0 0 var(--r-xl)",
                boxShadow: "var(--s-sm)",
              }}
            >
              <Search size={17} style={{ color: "var(--c-text-4)", flexShrink: 0 }} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Restaurant, plat, quartier…"
                className="flex-1 bg-transparent outline-none text-[15px]"
                style={{ color: "var(--c-text)" }}
              />
            </label>
            <button
              type="submit"
              className="px-6 font-semibold text-[14px] text-white transition-all active:scale-95"
              style={{
                background: "var(--c-accent)",
                borderRadius: "0 var(--r-xl) var(--r-xl) 0",
              }}
            >
              Rechercher
            </button>
          </form>

          {/* Quick suggestions */}
          <div className="anim-fade-up anim-delay-4" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "1.25rem" }}>
            {["Thiéboudienne", "Fruits de mer", "Terrasse", "Yassa", "Vue mer"].map((s) => (
              <button
                key={s}
                onClick={() => router.push(`/search?q=${encodeURIComponent(s)}`)}
                className="text-[12px] px-3 py-1.5 rounded-full transition-all hover:opacity-80 active:scale-95"
                style={{ background: "var(--c-surface)", color: "var(--c-text-3)", border: "1px solid var(--c-line)", boxShadow: "var(--s-xs)" }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CONTENT ════════════════════════════════════════════ */}
      <div
        className="page-wrap page-pad"
        style={{ display: "flex", flexDirection: "column", gap: "4.5rem", paddingTop: "3.5rem", paddingBottom: "5rem" }}
      >

        {/* Featured - wide hero + grid */}
        {featured.length > 0 && (
          <section>
            <SectionHead label="Populaire à Dakar" href="/restaurants" />
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {/* Wide hero */}
              <ListingCard listing={featured[0]} variant="wide" />
              {/* 2-col below */}
              {featured.length > 1 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "1.25rem" }}>
                  {featured.slice(1, 3).map((l) => (
                    <ListingCard key={l.id} listing={l} />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Near you */}
        {loading ? (
          <section>
            <SectionHead label="Près de vous" />
            <div className="flex gap-4 overflow-hidden">
              {[1, 2, 3].map((i) => <div key={i} className="flex-shrink-0 w-[220px]"><SkeletonCard /></div>)}
            </div>
          </section>
        ) : (
          <Rail items={nearby.slice(0, 8)} label="Près de vous" userCoords={userCoords ?? undefined} />
        )}

        {/* Open now */}
        {openNow.length > 0 && (
          <Rail items={openNow.slice(0, 8)} label="Ouvert maintenant" userCoords={userCoords ?? undefined} />
        )}

        {/* Restaurants */}
        <section>
          <SectionHead label="Restaurants" href="/restaurants" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1.25rem" }}>
            {getListingsByCategory("restaurants").slice(0, 3).map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        </section>

        {/* New */}
        {newest.length > 0 && (
          <Rail items={newest} label="Ajoutés récemment" />
        )}

        {/* CTA */}
        <section
          className="rounded-3xl text-center"
          style={{
            position: "relative",
            overflow: "hidden",
            background: `
              radial-gradient(ellipse 80% 100% at 50% 0%, color-mix(in srgb, var(--c-accent) 14%, transparent) 0%, transparent 60%),
              var(--c-tint)
            `,
            border: "1px solid var(--c-line)",
            padding: "clamp(2.75rem, 5vw, 4.5rem) 2rem",
          }}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: "var(--c-accent)" }}>
            Pour les restaurateurs
          </p>
          <h2 className="ts-display mb-3" style={{ fontSize: "clamp(1.5rem, 3.5vw, 2rem)", color: "var(--c-text)" }}>
            Votre établissement mérite sa place sur Teranga Spot
          </h2>
          <p className="text-[14px] mb-7 max-w-sm mx-auto leading-relaxed" style={{ color: "var(--c-text-3)" }}>
            Ajoutez votre menu, vos photos et vos horaires. Soyez découvert par des milliers de gourmets à Dakar.
          </p>
          <Link
            href="/auth"
            className="ts-pill ts-pill-primary inline-flex"
            style={{ gap: "6px", padding: "11px 26px" }}
          >
            Ajouter mon établissement <ArrowRight size={14} />
          </Link>
        </section>

      </div>
    </div>
  );
}
