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
    <div className="flex items-center justify-between" style={{ marginBottom: "1.5rem" }}>
      <h2 className="font-bold text-[20px] tracking-tight" style={{ color: "var(--c-text)" }}>{label}</h2>
      {href && (
        <Link
          href={href}
          className="flex items-center gap-1 text-[13px] font-semibold transition-opacity hover:opacity-70"
          style={{ color: "var(--c-accent)" }}
        >
          See all <ArrowRight size={13} />
        </Link>
      )}
    </div>
  );
}

/* ── Category entry ─────────────────────────────────────────── */
const CATS = [
  { href: "/restaurants", label: "Restaurants", icon: "🍽️", sub: "Dakar's best tables" },
  { href: "/hotels",      label: "Hotels",       icon: "🏨", sub: "Boutique to luxury" },
  { href: "/activities",  label: "Activities",   icon: "🎨", sub: "Workshops & more" },
];

function CategoryGrid() {
  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-4">
      {CATS.map(({ href, label, icon, sub }) => (
        <Link
          key={href}
          href={href}
          className="group flex flex-col items-center text-center p-4 sm:p-5 rounded-2xl transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98]"
          style={{ background: "var(--c-surface)", border: "1px solid var(--c-line)", boxShadow: "var(--s-xs)" }}
        >
          <span className="text-3xl mb-2.5" aria-hidden>{icon}</span>
          <p className="font-semibold text-[13px] sm:text-[14px] leading-tight" style={{ color: "var(--c-text)" }}>{label}</p>
          <p className="text-[11px] mt-0.5 hidden sm:block" style={{ color: "var(--c-text-4)" }}>{sub}</p>
        </Link>
      ))}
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
        style={{
          background: `
            radial-gradient(ellipse 90% 70% at 15% 60%, rgba(176, 114, 66, 0.08) 0%, transparent 55%),
            radial-gradient(ellipse 70% 90% at 85% 10%, rgba(176, 114, 66, 0.05) 0%, transparent 55%),
            var(--c-bg)
          `,
          padding: "clamp(3rem, 7vw, 6rem) var(--page-x) clamp(2.5rem, 6vw, 5rem)",
        }}
      >
        <div className="page-wrap">
          {/* Location pill */}
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium"
            style={{ background: "var(--c-surface)", color: "var(--c-text-3)", boxShadow: "var(--s-xs)", border: "1px solid var(--c-line)", marginBottom: "1.5rem" }}
          >
            <MapPin size={11} style={{ color: "var(--c-accent)" }} />
            Dakar, Sénégal
          </div>

          {/* Headline */}
          <h1
            className="font-bold tracking-tight"
            style={{
              fontSize: "clamp(2.25rem, 5.5vw, 4rem)",
              lineHeight: 1.1,
              color: "var(--c-text)",
              maxWidth: "14ch",
              marginBottom: "1.25rem",
            }}
          >
            What are you{" "}
            <span style={{ color: "var(--c-accent)" }}>in the mood for?</span>
          </h1>

          <p
            className="text-[16px] sm:text-[18px] leading-relaxed"
            style={{ color: "var(--c-text-3)", maxWidth: "42ch", marginBottom: "2.5rem" }}
          >
            Discover Dakar's best restaurants, hotels and activities — always up to date.
          </p>

          {/* Search bar */}
          <form onSubmit={search} style={{ display: "flex", maxWidth: 520 }}>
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
                placeholder="Restaurant, hôtel, atelier…"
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
              Search
            </button>
          </form>

          {/* Quick suggestions */}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "1.25rem" }}>
            {["Vue mer", "Fruits de mer", "Surf", "Boutique hotel", "Atelier"].map((s) => (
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

        {/* Categories */}
        <section>
          <SectionHead label="Browse by category" />
          <CategoryGrid />
        </section>

        {/* Featured — wide hero + grid */}
        {featured.length > 0 && (
          <section>
            <SectionHead label="Popular in Dakar" href="/restaurants" />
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
            <SectionHead label="Near you" />
            <div className="flex gap-4 overflow-hidden">
              {[1, 2, 3].map((i) => <div key={i} className="flex-shrink-0 w-[220px]"><SkeletonCard /></div>)}
            </div>
          </section>
        ) : (
          <Rail items={nearby.slice(0, 8)} label="Near you" userCoords={userCoords ?? undefined} />
        )}

        {/* Open now */}
        {openNow.length > 0 && (
          <Rail items={openNow.slice(0, 8)} label="Open right now" userCoords={userCoords ?? undefined} />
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
          <Rail items={newest} label="Just added" />
        )}

        {/* Activities */}
        <section>
          <SectionHead label="Activities" href="/activities" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1.25rem" }}>
            {getListingsByCategory("activities").map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        </section>

        {/* CTA */}
        <section
          className="rounded-3xl text-center"
          style={{
            background: "var(--c-tint)",
            border: "1px solid var(--c-line)",
            padding: "clamp(2.5rem, 5vw, 4rem) 2rem",
          }}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: "var(--c-accent)" }}>
            For businesses
          </p>
          <h2 className="font-bold text-[22px] sm:text-[28px] tracking-tight mb-3" style={{ color: "var(--c-text)" }}>
            Your place belongs on Teranga Spot
          </h2>
          <p className="text-[14px] mb-6 max-w-sm mx-auto leading-relaxed" style={{ color: "var(--c-text-3)" }}>
            Add your menu, photos and hours. Get discovered by thousands of people in Dakar.
          </p>
          <a
            href="#"
            className="ts-pill ts-pill-primary inline-flex"
            style={{ gap: "6px", padding: "10px 24px" }}
          >
            List your business <ArrowRight size={14} />
          </a>
        </section>

      </div>
    </div>
  );
}
