"use client";
import Link from "next/link";
import { Eye, Star, Heart, MessageSquare, UtensilsCrossed, Clock, ImageIcon, TrendingUp, ArrowUpRight, ChevronRight } from "lucide-react";
import { useRestaurant } from "@/lib/restaurant-context";

const STATS = [
  {
    label: "Vues ce mois",
    value: "1 284",
    delta: "+12%",
    icon: Eye,
    gradient: "linear-gradient(135deg, #667EEA 0%, #764BA2 100%)",
    glow: "rgba(102,126,234,0.25)",
  },
  {
    label: "Note moyenne",
    value: "4.7",
    delta: "sur 5",
    icon: Star,
    gradient: "linear-gradient(135deg, #F5A623 0%, #F76B1C 100%)",
    glow: "rgba(245,166,35,0.25)",
  },
  {
    label: "Enregistrements",
    value: "89",
    delta: "+8%",
    icon: Heart,
    gradient: "linear-gradient(135deg, #FF6B6B 0%, #EE0979 100%)",
    glow: "rgba(238,9,121,0.20)",
  },
  {
    label: "Avis reçus",
    value: "47",
    delta: "+3 ce mois",
    icon: MessageSquare,
    gradient: "linear-gradient(135deg, #11998E 0%, #38EF7D 100%)",
    glow: "rgba(56,239,125,0.20)",
  },
];

const QUICK = [
  { href: "/dashboard/menu",   icon: UtensilsCrossed, label: "Gérer le menu",    sub: "Ajouter ou modifier des plats",   color: "#F5A623" },
  { href: "/dashboard/hours",  icon: Clock,           label: "Horaires",          sub: "Mettre à jour vos heures",        color: "#667EEA" },
  { href: "/dashboard/photos", icon: ImageIcon,        label: "Photos",            sub: "Ajouter des photos",              color: "#11998E" },
];

const REVIEWS = [
  { name: "Aminata S.", rating: 5, text: "Absolument délicieux. Je reviens chaque semaine!", date: "Il y a 2 jours",   avatar: "#C8622A" },
  { name: "Pierre L.",  rating: 4, text: "Très bon service, le thiéboudienne était parfait.",  date: "Il y a 5 jours",  avatar: "#667EEA" },
  { name: "Marième D.", rating: 5, text: "Meilleur restaurant du Plateau, sans hésitation.",   date: "Il y a 1 semaine", avatar: "#11998E" },
];

export default function DashboardPage() {
  const { restaurant } = useRestaurant();
  return (
    <div style={{ minHeight: "100dvh", background: "var(--c-bg)" }}>

      {/* ── Hero banner ────────────────────────────────── */}
      <div
        style={{
          background: "linear-gradient(120deg, #1C1410 0%, #2D1A0A 40%, #1C1410 100%)",
          padding: "clamp(2rem,4vw,3rem) clamp(1.25rem,4vw,2.5rem) 5rem",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Decorative circles */}
        <div style={{ position: "absolute", top: -60, right: -60, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(176,114,66,0.18) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -40, left: "30%", width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(102,126,234,0.12) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div style={{ position: "relative", maxWidth: 860, margin: "0 auto" }}>
          {/* Top row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem", flexWrap: "wrap", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#50C878", boxShadow: "0 0 8px #50C878" }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.60)", letterSpacing: "0.05em" }}>
                PROFIL ACTIF
              </span>
            </div>
            <Link
              href="/"
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "7px 14px", borderRadius: 999,
                background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.15)",
                color: "rgba(255,255,255,0.75)", fontSize: 12, fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Voir ma page <ArrowUpRight size={12} />
            </Link>
          </div>

          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.45)", marginBottom: 8, fontWeight: 500 }}>
            Bonjour
          </p>
          <h1 style={{
            fontWeight: 800,
            fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
            color: "white",
            letterSpacing: "-0.025em",
            lineHeight: 1.15,
            marginBottom: 6,
          }}>
            {restaurant?.name ?? "Mon Restaurant"}
          </h1>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.45)", marginBottom: 0 }}>
            Voici ce qui se passe aujourd'hui
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "0 clamp(1.25rem,4vw,2.5rem)", marginTop: -52 }}>

        {/* ── Stat cards (lifted over banner) ───────────── */}
        <div
          className="anim-fade-up"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
            gap: 14,
            marginBottom: "2rem",
          }}
        >
          {STATS.map(({ label, value, delta, icon: Icon, gradient, glow }, i) => (
            <div
              key={label}
              className="anim-fade-up"
              style={{
                animationDelay: `${i * 0.07}s`,
                padding: "20px 18px",
                borderRadius: 20,
                background: "var(--c-surface)",
                border: "1px solid var(--c-line)",
                boxShadow: `var(--s-md), 0 0 0 0 ${glow}`,
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
                cursor: "default",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(-3px)";
                (e.currentTarget as HTMLElement).style.boxShadow = `var(--s-lg), 0 0 24px ${glow}`;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                (e.currentTarget as HTMLElement).style.boxShadow = `var(--s-md), 0 0 0 0 ${glow}`;
              }}
            >
              {/* Icon */}
              <div style={{
                width: 40, height: 40, borderRadius: 12, marginBottom: 14,
                background: gradient,
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: `0 4px 12px ${glow}`,
              }}>
                <Icon size={18} style={{ color: "white" }} />
              </div>

              {/* Value */}
              <p style={{ fontWeight: 800, fontSize: 28, color: "var(--c-text)", letterSpacing: "-0.03em", lineHeight: 1, marginBottom: 4 }}>
                {value}
              </p>
              <p style={{ fontSize: 12, color: "var(--c-text-4)", marginBottom: 10 }}>{label}</p>

              {/* Delta */}
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 4,
                padding: "2px 8px", borderRadius: 999,
                background: "var(--c-tint)",
              }}>
                <TrendingUp size={9} style={{ color: "var(--c-accent)" }} />
                <span style={{ fontSize: 10, fontWeight: 700, color: "var(--c-accent)" }}>{delta}</span>
              </div>
            </div>
          ))}
        </div>

        {/* ── Quick actions ─────────────────────────────── */}
        <div className="anim-fade-up" style={{ marginBottom: "2rem" }}>
          <h2 style={{ fontWeight: 700, fontSize: 15, color: "var(--c-text)", marginBottom: 12, letterSpacing: "-0.01em" }}>
            Actions rapides
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
            {QUICK.map(({ href, icon: Icon, label, sub, color }, i) => (
              <Link
                key={href}
                href={href}
                className="anim-fade-up"
                style={{
                  animationDelay: `${i * 0.06}s`,
                  display: "flex", alignItems: "center", gap: 14,
                  padding: "16px 18px",
                  borderRadius: 18,
                  background: "var(--c-surface)",
                  border: "1.5px solid var(--c-line)",
                  textDecoration: "none",
                  transition: "all 0.18s ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = color;
                  (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
                  (e.currentTarget as HTMLElement).style.boxShadow = `var(--s-md), 0 0 16px ${color}22`;
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.borderColor = "var(--c-line)";
                  (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                  (e.currentTarget as HTMLElement).style.boxShadow = "none";
                }}
              >
                <div style={{ width: 40, height: 40, borderRadius: 12, background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={18} style={{ color }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 700, fontSize: 13, color: "var(--c-text)", marginBottom: 2 }}>{label}</p>
                  <p style={{ fontSize: 11, color: "var(--c-text-4)", lineHeight: 1.4 }}>{sub}</p>
                </div>
                <ChevronRight size={14} style={{ color: "var(--c-text-4)", flexShrink: 0 }} />
              </Link>
            ))}
          </div>
        </div>

        {/* ── Recent reviews ────────────────────────────── */}
        <div className="anim-fade-up" style={{ marginBottom: "3rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <h2 style={{ fontWeight: 700, fontSize: 15, color: "var(--c-text)", letterSpacing: "-0.01em" }}>
              Derniers avis
            </h2>
            <span style={{ fontSize: 12, color: "var(--c-accent)", fontWeight: 600, cursor: "pointer" }}>
              Voir tout
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
            {REVIEWS.map((r, i) => (
              <div
                key={i}
                className="anim-fade-up"
                style={{
                  animationDelay: `${i * 0.06}s`,
                  padding: "18px",
                  borderRadius: 18,
                  background: "var(--c-surface)",
                  border: "1px solid var(--c-line)",
                  boxShadow: "var(--s-xs)",
                  position: "relative",
                }}
              >
                {/* Quote mark */}
                <div style={{ fontSize: 48, lineHeight: 1, color: "var(--c-accent)", opacity: 0.10, position: "absolute", top: 8, left: 14, fontFamily: "Georgia, serif", userSelect: "none" }}>"</div>

                {/* Stars */}
                <div style={{ display: "flex", gap: 2, marginBottom: 10 }}>
                  {[1,2,3,4,5].map((s) => (
                    <Star key={s} size={12} fill={s <= r.rating ? "#F5A623" : "none"} style={{ color: s <= r.rating ? "#F5A623" : "var(--c-line-2)" }} />
                  ))}
                </div>

                <p style={{ fontSize: 13, color: "var(--c-text-2)", lineHeight: 1.6, marginBottom: 14 }}>
                  {r.text}
                </p>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: r.avatar, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: "white" }}>
                      {r.name[0]}
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "var(--c-text-2)" }}>{r.name}</span>
                  </div>
                  <span style={{ fontSize: 11, color: "var(--c-text-4)" }}>{r.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
