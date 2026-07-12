"use client";
import { usePathname } from "next/navigation";
import TopNav from "./TopNav";
import BottomTabBar from "./BottomTabBar";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStandalone = pathname.startsWith("/auth") || pathname.startsWith("/dashboard");

  if (isStandalone) {
    return <>{children}</>;
  }

  return (
    <>
      <TopNav />
      <main style={{ flex: 1, paddingBottom: "6rem" }}>{children}</main>
      <BottomTabBar />
      <footer
        className="hidden md:block"
        style={{ borderTop: "1px solid var(--c-line)", background: "var(--c-surface)" }}
      >
        <div className="page-wrap page-pad" style={{ padding: "3rem var(--page-x)" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "4rem", flexWrap: "wrap" }}>
            <div>
              <p style={{ fontWeight: 800, fontSize: 18, color: "var(--c-text)", marginBottom: 4 }}>
                Teranga<span style={{ color: "var(--c-accent)" }}>Spot</span>
              </p>
              <p style={{ fontSize: 13, color: "var(--c-text-4)" }}>Discovering Dakar, together.</p>
            </div>
            <div style={{ display: "flex", gap: "4rem", fontSize: 14, flexWrap: "wrap" }}>
              {[
                { title: "Explorer", links: [{ href: "/restaurants", label: "Restaurants" }, { href: "/hotels", label: "Hôtels" }, { href: "/activities", label: "Activités" }] },
                { title: "Entreprise", links: [{ href: "#", label: "À propos" }, { href: "#", label: "Ajouter un lieu" }, { href: "#", label: "Contact" }] },
              ].map(({ title, links }) => (
                <div key={title}>
                  <p style={{ fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--c-text-4)", marginBottom: 16 }}>{title}</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {links.map(({ href, label }) => (
                      <a key={`${title}-${label}`} href={href} style={{ color: "var(--c-text-3)", textDecoration: "none", fontSize: 14, transition: "color 0.15s ease" }}>{label}</a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 40, paddingTop: 24, borderTop: "1px solid var(--c-line)", fontSize: 12, color: "var(--c-text-4)", flexWrap: "wrap", gap: 8 }}>
            <p>© 2026 Teranga Spot. Tous droits réservés.</p>
            <p>Fait avec soin à Dakar 🇸🇳</p>
          </div>
        </div>
      </footer>
    </>
  );
}
