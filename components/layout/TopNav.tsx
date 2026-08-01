"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, MapPin, Heart, X, ChevronDown, Check } from "lucide-react";
import { useState } from "react";
import ThemeToggle from "@/components/ui/ThemeToggle";

const NAV = [
  { href: "/restaurants", label: "Restaurants" },
];

/* Sénégal locations - used as a location filter */
const DAKAR_AREAS = [
  "Plateau", "Médina", "Almadies", "Ngor", "Yoff", "Ouakam",
  "Mermoz", "Point-E", "Fann", "Sacré-Cœur", "Parcelles Assainies",
  "Liberté 6", "Grand Yoff", "Ouest-Foire", "Les Mamelles",
];
const OTHER_CITIES = [
  "Thiès", "Saint-Louis", "Mbour", "Saly", "Rufisque",
  "Ziguinchor", "Touba", "Diourbel", "Kaolack", "Louga",
];

export default function TopNav() {
  const pathname = usePathname();
  const router   = useRouter();
  const [query, setQuery]         = useState("");
  const [searching, setSearching] = useState(false);
  const [locOpen, setLocOpen]     = useState(false);
  const [location, setLocation]   = useState("Dakar");
  const [locFilter, setLocFilter] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setSearching(false);
    }
  }

  /* Transparent liquid-glass bar - constant, no scroll flip */
  const glassStyle: React.CSSProperties = {
    background: "transparent",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
    borderBottom: "1px solid transparent",
  };

  const pill: React.CSSProperties = {
    display: "flex", alignItems: "center", gap: 6,
    padding: "7px 14px", borderRadius: 999,
    fontSize: 13, fontWeight: 600, cursor: "pointer",
    background: "var(--c-glass)", color: "var(--c-text)",
    border: "1px solid var(--c-glass-border)",
    transition: "background 0.15s ease", textDecoration: "none",
  };

  const iconBtn: React.CSSProperties = {
    width: 34, height: 34, borderRadius: "50%",
    display: "flex", alignItems: "center", justifyContent: "center",
    background: "var(--c-glass)", color: "var(--c-text-2)",
    border: "1px solid var(--c-glass-border)", cursor: "pointer",
    textDecoration: "none", flexShrink: 0,
    transition: "background 0.15s ease, transform 0.15s ease",
  };

  const filteredDakar  = DAKAR_AREAS.filter((a) => a.toLowerCase().includes(locFilter.toLowerCase()));
  const filteredCities = OTHER_CITIES.filter((a) => a.toLowerCase().includes(locFilter.toLowerCase()));

  function LocRow({ name }: { name: string }) {
    const on = location === name;
    return (
      <button
        onClick={() => { setLocation(name); setLocOpen(false); setLocFilter(""); }}
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
          width: "100%", padding: "9px 12px", borderRadius: 10, cursor: "pointer",
          background: on ? "var(--c-accent-faint)" : "transparent", border: "none", textAlign: "left",
          transition: "background 0.12s ease",
        }}
        onMouseEnter={(e) => { if (!on) (e.currentTarget as HTMLElement).style.background = "var(--c-tint)"; }}
        onMouseLeave={(e) => { if (!on) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
      >
        <span style={{ fontSize: 13.5, fontWeight: on ? 700 : 500, color: on ? "var(--c-accent)" : "var(--c-text-2)" }}>{name}</span>
        {on && <Check size={14} style={{ color: "var(--c-accent)" }} />}
      </button>
    );
  }

  return (
    <header className="sticky top-0 z-40" style={glassStyle}>
      <div className="page-wrap page-pad flex items-center gap-2 sm:gap-3 md:gap-5" style={{ height: 58 }}>
        {/* Logo */}
        <Link href="/" className="ts-display" style={{ fontSize: "clamp(16px, 4.5vw, 19px)", flexShrink: 0, textDecoration: "none", whiteSpace: "nowrap" }}>
          <span style={{ color: "var(--c-text)" }}>Teranga</span>
          <span style={{ color: "var(--c-accent)" }}>Spot</span>
        </Link>

        {/* Nav links */}
        <nav style={{ alignItems: "center", gap: 2 }} className="hidden md:flex">
          {NAV.map(({ href, label }) => {
            const active = pathname.startsWith(href);
            return (
              <Link key={href} href={href} style={{ padding: "6px 14px", borderRadius: 999, fontSize: 13, fontWeight: active ? 600 : 500, textDecoration: "none", color: active ? "var(--c-accent)" : "var(--c-text-2)", background: active ? "color-mix(in srgb, var(--c-accent) 12%, transparent)" : "transparent", transition: "all 0.15s ease" }}>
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
              alignItems: "center", gap: 8,
              padding: "8px 8px 8px 14px", borderRadius: 999,
              background: "var(--c-surface)",
              border: "1.5px solid var(--c-accent)",
              minWidth: 260, boxShadow: "0 6px 20px color-mix(in srgb, var(--c-accent) 18%, transparent)",
            }}
            className="hidden sm:flex"
          >
            <Search size={14} style={{ color: "var(--c-accent)", flexShrink: 0 }} />
            <input
              autoFocus
              className="ts-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un restaurant…"
              style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: 13.5, color: "var(--c-text)", fontFamily: "inherit" }}
            />
            <button
              type="button"
              onClick={() => { setQuery(""); setSearching(false); }}
              aria-label="Fermer"
              style={{ width: 26, height: 26, borderRadius: "50%", flexShrink: 0, background: "var(--c-tint)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <X size={13} style={{ color: "var(--c-text-3)" }} />
            </button>
          </form>
        ) : (
          <button
            onClick={() => setSearching(true)}
            style={{ ...pill, display: undefined }}
            className="hidden sm:flex"
            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "var(--c-glass-strong)")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "var(--c-glass)")}
          >
            <Search size={13} /> Rechercher
          </button>
        )}

        {/* ── Location filter ──────────────────────────────────── */}
        <div style={{ position: "relative" }} className="hidden lg:block">
          <button
            onClick={() => setLocOpen((v) => !v)}
            style={{ ...pill, background: locOpen ? "var(--c-accent-faint)" : "var(--c-glass)", borderColor: locOpen ? "var(--c-accent-subtle)" : "var(--c-glass-border)" }}
          >
            <MapPin size={12} style={{ color: "var(--c-accent)" }} />
            <span style={{ color: locOpen ? "var(--c-accent)" : "var(--c-text)", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{location}</span>
            <ChevronDown size={13} style={{ color: "var(--c-text-3)", transform: locOpen ? "rotate(180deg)" : "none", transition: "transform 0.15s ease" }} />
          </button>

          {locOpen && (
            <>
              {/* click-away overlay */}
              <div onClick={() => setLocOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 30 }} />
              {/* dropdown */}
              <div
                className="anim-scale-in"
                style={{
                  position: "absolute", top: "calc(100% + 8px)", right: 0, zIndex: 45,
                  width: 260, maxHeight: 380, overflowY: "auto",
                  background: "var(--c-surface)", borderRadius: 16,
                  border: "1px solid var(--c-line)", boxShadow: "var(--s-lg)",
                  padding: 8,
                }}
              >
                {/* Filter input */}
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 10, background: "var(--c-tint)", marginBottom: 6 }}>
                  <Search size={13} style={{ color: "var(--c-text-4)", flexShrink: 0 }} />
                  <input
                    className="ts-input"
                    value={locFilter}
                    onChange={(e) => setLocFilter(e.target.value)}
                    placeholder="Chercher une zone…"
                    style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: 13, color: "var(--c-text)", fontFamily: "inherit" }}
                  />
                </div>

                {/* All Senegal */}
                <LocRow name="Tout le Sénégal" />
                <LocRow name="Dakar" />

                {filteredDakar.length > 0 && (
                  <>
                    <p style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--c-text-4)", padding: "10px 12px 6px" }}>Quartiers de Dakar</p>
                    {filteredDakar.map((a) => <LocRow key={a} name={a} />)}
                  </>
                )}
                {filteredCities.length > 0 && (
                  <>
                    <p style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--c-text-4)", padding: "10px 12px 6px" }}>Autres villes</p>
                    {filteredCities.map((a) => <LocRow key={a} name={a} />)}
                  </>
                )}
                {filteredDakar.length === 0 && filteredCities.length === 0 && (
                  <p style={{ fontSize: 12.5, color: "var(--c-text-4)", padding: "16px 12px", textAlign: "center" }}>Aucune zone trouvée</p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Saved */}
        <Link href="/saved" aria-label="Favoris" style={iconBtn}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--c-glass-strong)"; (e.currentTarget as HTMLElement).style.transform = "scale(1.08)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--c-glass)"; (e.currentTarget as HTMLElement).style.transform = "scale(1)"; }}
        >
          <Heart size={14} />
        </Link>

        {/* Theme toggle - desktop/tablet only; mobile gets it in the bottom tab bar */}
        <div className="hidden sm:block">
          <ThemeToggle compact />
        </div>

        {/* Profile */}
        <Link href="/auth" aria-label="Mon compte" title="Mon compte"
          style={{ width: 34, height: 34, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--c-accent)", color: "white", fontSize: 13, fontWeight: 700, flexShrink: 0, cursor: "pointer", boxShadow: "var(--s-sm)", transition: "transform 0.15s ease", textDecoration: "none" }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.transform = "scale(1.08)")}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.transform = "scale(1)")}
        >
          SD
        </Link>
      </div>
    </header>
  );
}
