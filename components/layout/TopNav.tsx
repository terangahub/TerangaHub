"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, MapPin, Heart, User } from "lucide-react";
import { useState, useEffect } from "react";

const NAV = [
  { href: "/restaurants", label: "Restaurants" },
  { href: "/hotels",      label: "Hôtels"      },
  { href: "/activities",  label: "Activités"   },
];

export default function TopNav() {
  const pathname = usePathname();
  const router   = useRouter();
  const [query, setQuery]         = useState("");
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled]   = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setSearching(false);
    }
  }

  /* Glass surface — always blur, tint appears subtly on scroll */
  const glassStyle: React.CSSProperties = {
    background: scrolled ? "rgba(250,248,245,0.72)" : "transparent",
    backdropFilter: "blur(28px) saturate(180%)",
    WebkitBackdropFilter: "blur(28px) saturate(180%)",
    borderBottom: scrolled ? "1px solid rgba(0,0,0,0.07)" : "1px solid transparent",
    transition: "background 0.4s ease, border-color 0.35s ease",
  };

  /* Small control pill — dark tint, always readable on any bg */
  const pill: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 6,
    padding: "7px 14px",
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    background: "rgba(0, 0, 0, 0.07)",
    color: "var(--c-text)",
    border: "1px solid rgba(0,0,0,0.10)",
    transition: "background 0.15s ease",
    textDecoration: "none",
  };

  const iconBtn: React.CSSProperties = {
    width: 34,
    height: 34,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(0, 0, 0, 0.07)",
    color: "var(--c-text-2)",
    border: "1px solid rgba(0,0,0,0.10)",
    cursor: "pointer",
    textDecoration: "none",
    flexShrink: 0,
    transition: "background 0.15s ease, transform 0.15s ease",
  };

  return (
    <header className="sticky top-0 z-40" style={glassStyle}>
      <div
        className="page-wrap page-pad"
        style={{ height: 58, display: "flex", alignItems: "center", gap: 20 }}
      >
        {/* ── Logo ─────────────────────────────────────────────── */}
        <Link
          href="/"
          style={{ fontWeight: 700, fontSize: 17, letterSpacing: "-0.02em", flexShrink: 0, textDecoration: "none" }}
        >
          <span style={{ color: "var(--c-text)" }}>Teranga</span>
          <span style={{ color: "var(--c-accent)" }}>Spot</span>
        </Link>

        {/* ── Nav links — desktop ───────────────────────────────── */}
        <nav style={{ display: "flex", alignItems: "center", gap: 2 }} className="hidden md:flex">
          {NAV.map(({ href, label }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                style={{
                  padding: "6px 14px",
                  borderRadius: 999,
                  fontSize: 13,
                  fontWeight: active ? 600 : 500,
                  textDecoration: "none",
                  color: active ? "var(--c-accent)" : "var(--c-text-2)",
                  background: active ? "rgba(176,114,66,0.12)" : "transparent",
                  transition: "all 0.15s ease",
                }}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div style={{ flex: 1 }} />

        {/* ── Search ───────────────────────────────────────────── */}
        {searching ? (
          <form
            onSubmit={submit}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "7px 14px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.85)",
              border: "1.5px solid rgba(0,0,0,0.12)",
              minWidth: 220,
              boxShadow: "var(--s-sm)",
            }}
            className="hidden sm:flex"
          >
            <Search size={13} style={{ color: "var(--c-text-3)", flexShrink: 0 }} />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search places…"
              style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: 13, color: "var(--c-text)" }}
              onBlur={() => !query && setSearching(false)}
            />
          </form>
        ) : (
          <button
            onClick={() => setSearching(true)}
            style={pill}
            className="hidden sm:flex"
            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(0,0,0,0.12)")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(0,0,0,0.07)")}
          >
            <Search size={13} />
            Search
          </button>
        )}

        {/* ── Location ─────────────────────────────────────────── */}
        <div style={pill} className="hidden lg:flex">
          <MapPin size={11} style={{ color: "var(--c-accent)" }} />
          Dakar
        </div>

        {/* ── Saved ────────────────────────────────────────────── */}
        <Link
          href="/saved"
          aria-label="Saved places"
          style={iconBtn}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = "rgba(0,0,0,0.12)";
            (e.currentTarget as HTMLElement).style.transform = "scale(1.08)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = "rgba(0,0,0,0.07)";
            (e.currentTarget as HTMLElement).style.transform = "scale(1)";
          }}
        >
          <Heart size={14} />
        </Link>

        {/* ── Profile ──────────────────────────────────────────── */}
        <Link
          href="/auth"
          aria-label="Mon compte"
          style={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--c-accent)",
            color: "white",
            fontSize: 13,
            fontWeight: 700,
            flexShrink: 0,
            cursor: "pointer",
            boxShadow: "var(--s-sm)",
            transition: "transform 0.15s ease",
            textDecoration: "none",
          }}
          title="Mon compte"
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.transform = "scale(1.08)")}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.transform = "scale(1)")}
        >
          SD
        </Link>
      </div>
    </header>
  );
}
