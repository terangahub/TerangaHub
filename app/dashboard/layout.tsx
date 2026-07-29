"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { RestaurantProvider, useRestaurant } from "@/lib/restaurant-context";
import {
  LayoutDashboard, UtensilsCrossed, Clock, ImageIcon, LogOut, Store,
  ChevronRight, Settings,
} from "lucide-react";

const NAV = [
  { href: "/dashboard",         icon: LayoutDashboard, label: "Vue d'ensemble" },
  { href: "/dashboard/profile", icon: Settings,        label: "Infos"          },
  { href: "/dashboard/menu",    icon: UtensilsCrossed, label: "Menu"           },
  /* Masqué tant que les événements ne sont pas affichés côté public.
     Le code et les données Firestore restent en place. */
  // { href: "/dashboard/events",  icon: Megaphone,       label: "Événements"     },
  { href: "/dashboard/hours",   icon: Clock,           label: "Horaires"       },
  { href: "/dashboard/photos",  icon: ImageIcon,        label: "Photos"         },
];

/* ── Sidebar nav item ─────────────────────────────────────── */
function NavItem({ href, icon: Icon, label, active }: {
  href: string; icon: React.ElementType; label: string; active: boolean;
}) {
  return (
    <Link
      href={href}
      title={label}
      className="dash-nav-item"
      style={{
        display: "flex", alignItems: "center", gap: 12,
        padding: "10px 14px", borderRadius: 14, textDecoration: "none",
        background: active ? "rgba(255,255,255,0.12)" : "transparent",
        transition: "background 0.18s ease", position: "relative", overflow: "hidden",
      }}
      onMouseEnter={(e) => !active && ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)")}
      onMouseLeave={(e) => !active && ((e.currentTarget as HTMLElement).style.background = "transparent")}
    >
      {active && (
        <div style={{ position: "absolute", left: 0, top: "20%", bottom: "20%", width: 3, borderRadius: 999, background: "var(--c-accent)", boxShadow: "0 0 8px var(--c-accent)" }} />
      )}
      <div style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: active ? "var(--c-accent)" : "rgba(255,255,255,0.08)", transition: "background 0.18s ease" }}>
        <Icon size={15} style={{ color: active ? "white" : "rgba(255,255,255,0.65)" }} />
      </div>
      <span className="dash-collapse" style={{ fontSize: 13, fontWeight: active ? 700 : 500, color: active ? "white" : "rgba(255,255,255,0.65)", transition: "color 0.18s ease" }}>
        {label}
      </span>
      {active && <ChevronRight className="dash-collapse" size={13} style={{ color: "rgba(255,255,255,0.4)", marginLeft: "auto" }} />}
    </Link>
  );
}

/* ── Shell (has access to the restaurant context) ─────────── */
function DashboardShell({ children, onLogout }: { children: React.ReactNode; onLogout: () => void }) {
  const pathname = usePathname();
  const { restaurant } = useRestaurant();
  const published = restaurant?.status === "published";

  return (
    <div style={{ display: "flex", minHeight: "100dvh", background: "var(--c-bg)" }}>
      {/* ══ SIDEBAR ══════════════════════════════════════════ */}
      <aside
        className="dash-sidebar"
        style={{
          flexShrink: 0,
          background: "linear-gradient(160deg, #1C1410 0%, #241810 50%, #1A1209 100%)",
          display: "flex", flexDirection: "column",
          position: "sticky", top: 0, height: "100dvh",
          overflowY: "auto", overflowX: "hidden",
          boxShadow: "4px 0 32px rgba(0,0,0,0.18)",
        }}
      >
        {/* Logo */}
        <div style={{ padding: "1.5rem 1.25rem 0" }}>
          <Link href="/" style={{ textDecoration: "none", display: "block", marginBottom: "1.5rem" }}>
            <span className="dash-collapse" style={{ fontWeight: 800, fontSize: 17, letterSpacing: "-0.02em", color: "rgba(255,255,255,0.90)", whiteSpace: "nowrap" }}>
              Teranga<span style={{ color: "var(--c-accent)" }}>Spot</span>
            </span>
            <span className="dash-logo-mark" style={{ fontWeight: 800, fontSize: 20, color: "var(--c-accent)", display: "none" }}>T</span>
          </Link>
        </div>

        {/* Restaurant card */}
        <div style={{ padding: "0 1rem 1rem" }}>
          <div className="dash-restaurant-card" style={{ padding: "14px", borderRadius: 16, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.10)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center" }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, flexShrink: 0, background: "linear-gradient(135deg, var(--c-accent) 0%, #C8622A 100%)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(176,114,66,0.40)" }}>
                <Store size={17} style={{ color: "white" }} />
              </div>
              <div className="dash-collapse" style={{ minWidth: 0 }}>
                <p style={{ fontWeight: 700, fontSize: 13, color: "white", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {restaurant?.name ?? "Mon Restaurant"}
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 3 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: published ? "#50C878" : "#B8933A", display: "inline-block", flexShrink: 0 }} />
                  <span style={{ fontSize: 11, color: published ? "#50C878" : "#D9B26A", fontWeight: 600 }}>{published ? "Publié" : "Brouillon"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ height: 1, background: "rgba(255,255,255,0.07)", margin: "0 1rem 1rem" }} />

        {/* Nav */}
        <nav style={{ flex: 1, padding: "0 0.75rem", display: "flex", flexDirection: "column", gap: 3 }}>
          <p className="dash-collapse" style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "rgba(255,255,255,0.30)", padding: "0 8px", marginBottom: 8 }}>
            Gestion
          </p>
          {NAV.map(({ href, icon, label }) => (
            <NavItem key={href} href={href} icon={icon} label={label} active={pathname === href} />
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding: "1rem 0.75rem 1.5rem" }}>
          <div style={{ height: 1, background: "rgba(255,255,255,0.07)", marginBottom: 12 }} />
          <button
            onClick={onLogout}
            title="Déconnexion"
            className="dash-nav-item"
            style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 14px", borderRadius: 12, background: "transparent", border: "none", cursor: "pointer", transition: "background 0.15s ease" }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.07)")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}
          >
            <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <LogOut size={14} style={{ color: "rgba(255,255,255,0.50)" }} />
            </div>
            <span className="dash-collapse" style={{ fontSize: 13, color: "rgba(255,255,255,0.50)", fontWeight: 500 }}>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* ══ CONTENT ══════════════════════════════════════════ */}
      <main style={{ flex: 1, minWidth: 0 }}>{children}</main>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace("/auth");
  }, [loading, user, router]);

  async function handleLogout() {
    await logout();
    router.replace("/");
  }

  if (loading || !user) {
    return (
      <div style={{ minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--c-bg)" }}>
        <p style={{ fontSize: 14, color: "var(--c-text-4)", fontWeight: 600 }}>Chargement…</p>
      </div>
    );
  }

  return (
    <RestaurantProvider>
      <DashboardShell onLogout={handleLogout}>{children}</DashboardShell>
    </RestaurantProvider>
  );
}
