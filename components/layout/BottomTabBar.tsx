"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Search, Heart, User, Sparkles, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme-context";

const TABS = [
  { href: "/",       label: "Découvrir", icon: Compass, exact: true },
  { href: "/search", label: "Recherche", icon: Search  },
  { href: "/saved",  label: "Favoris",   icon: Heart   },
  { href: "/auth",   label: "Compte",    icon: User    },
];

const itemStyle: React.CSSProperties = {
  flex: 1, minWidth: 0, display: "flex", flexDirection: "column",
  alignItems: "center", justifyContent: "center",
  paddingTop: 10, paddingBottom: 4, gap: 3,
  textDecoration: "none", transition: "opacity 0.15s ease",
  background: "none", border: "none", cursor: "pointer",
};

const labelStyle: React.CSSProperties = {
  fontSize: 8.5, fontWeight: 700, textTransform: "uppercase",
  letterSpacing: "0.04em", maxWidth: "100%",
  whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
};

export default function BottomTabBar() {
  const pathname = usePathname();
  const { theme, toggleThemeAt } = useTheme();
  const isPremium = theme === "premium";

  function handleThemeClick(e: React.MouseEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleThemeAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 flex"
      style={{
        background: "var(--c-glass-bg)",
        backdropFilter: "blur(28px) saturate(180%)",
        WebkitBackdropFilter: "blur(28px) saturate(180%)",
        borderTop: "1px solid var(--c-glass-border)",
        paddingBottom: "env(safe-area-inset-bottom, 6px)",
      }}
    >
      {TABS.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link key={label} href={href} style={itemStyle}>
            <Icon
              size={20}
              strokeWidth={active ? 2.5 : 1.6}
              style={{ color: active ? "var(--c-accent)" : "var(--c-text-3)" }}
            />
            <span style={{ ...labelStyle, color: active ? "var(--c-accent)" : "var(--c-text-4)" }}>
              {label}
            </span>
          </Link>
        );
      })}

      {/* Theme toggle - lives here on mobile instead of the crowded top bar */}
      <button
        type="button"
        onClick={handleThemeClick}
        role="switch"
        aria-checked={isPremium}
        aria-label={isPremium ? "Passer en mode Light" : "Passer en mode Premium"}
        style={itemStyle}
      >
        {isPremium ? <Sparkles size={20} style={{ color: "var(--c-accent)" }} /> : <Sun size={20} strokeWidth={1.6} style={{ color: "var(--c-text-3)" }} />}
        <span style={{ ...labelStyle, color: "var(--c-text-4)" }}>
          {isPremium ? "Premium" : "Light"}
        </span>
      </button>
    </nav>
  );
}
