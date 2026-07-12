"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Search, Heart, User } from "lucide-react";

const TABS = [
  { href: "/",       label: "Discover", icon: Compass, exact: true },
  { href: "/search", label: "Search",   icon: Search  },
  { href: "/saved",  label: "Saved",    icon: Heart   },
  { href: "/auth",   label: "Account",  icon: User    },
];

export default function BottomTabBar() {
  const pathname = usePathname();
  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 flex"
      style={{
        background: "rgba(250,248,245,0.60)",
        backdropFilter: "blur(28px) saturate(180%)",
        WebkitBackdropFilter: "blur(28px) saturate(180%)",
        borderTop: "1px solid rgba(0,0,0,0.06)",
        paddingBottom: "env(safe-area-inset-bottom, 6px)",
      }}
    >
      {TABS.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={label}
            href={href}
            style={{
              flex: 1, display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              paddingTop: 10, paddingBottom: 4, gap: 3,
              textDecoration: "none", transition: "opacity 0.15s ease",
            }}
          >
            <Icon
              size={20}
              strokeWidth={active ? 2.5 : 1.6}
              style={{ color: active ? "var(--c-accent)" : "var(--c-text-3)" }}
            />
            <span style={{
              fontSize: 9, fontWeight: 700, textTransform: "uppercase",
              letterSpacing: "0.06em",
              color: active ? "var(--c-accent)" : "var(--c-text-4)",
            }}>
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
