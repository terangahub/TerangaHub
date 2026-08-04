"use client";
import { use, useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, Star, MapPin, Phone, Drumstick, Fish, Salad, CupSoda, CakeSlice, Soup, Wheat, UtensilsCrossed, ClipboardList } from "lucide-react";
import { getListingBySlug } from "@/lib/mock-data";
import { getLiveStatusFr } from "@/lib/utils";
import { getRestaurantBySlug, fetchMenu } from "@/lib/menu";
import { getHoursStatusFr, type WeeklyHours, type SpecialDay } from "@/lib/hours";

const xof = (n: number) =>
  new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(n);

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Firestore lookup timed out")), ms);
    promise.then((v) => { clearTimeout(timer); resolve(v); }, (e) => { clearTimeout(timer); reject(e); });
  });
}

function catIcon(name: string) {
  const n = name.toLowerCase();
  if (/grill|viande|brochet|poulet|agneau|bœuf|boeuf/.test(n)) return Drumstick;
  if (/poisson|mer|fruits de mer|thiof|homard|crevette/.test(n)) return Fish;
  if (/entrée|entree|salade/.test(n)) return Salad;
  if (/boisson|vin|cocktail|jus/.test(n)) return CupSoda;
  if (/dessert|sucr/.test(n)) return CakeSlice;
  if (/sauce|mijot/.test(n)) return Soup;
  if (/accompagn|riz/.test(n)) return Wheat;
  return UtensilsCrossed;
}

interface ViewDish { id: string; name: string; description: string; price: number; tags?: string[]; available: boolean; photo?: string; }
interface ViewCat  { id: string; name: string; items: ViewDish[]; }
interface MenuView {
  name: string; slug: string; area?: string;
  rating?: number; reviewCount?: number; phone?: string;
  open?: boolean; statusKnown: boolean;
  menu: ViewCat[];
}

export default function FullMenuPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [view, setView] = useState<MenuView | null>(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      let v: MenuView | null = null;

      // 1) Try Firestore (real restaurants) — race against a short timeout
      // so an unreachable/slow backend can't stall the page for ~10s+
      // before falling back to the mock demo data.
      try {
        const r = await withTimeout(getRestaurantBySlug(slug), 1500) as Record<string, unknown> | null;
        if (r) {
          const { categories, items } = await withTimeout(fetchMenu(r.id as string), 1500);
          const weekly = r.hours as WeeklyHours | undefined;
          const st = weekly ? getHoursStatusFr(weekly, (r.specialHours as SpecialDay[] | undefined) ?? []) : null;
          v = {
            name: (r.name as string) ?? "Restaurant",
            slug,
            area: r.area as string | undefined,
            rating: r.rating as number | undefined,
            reviewCount: r.reviewCount as number | undefined,
            phone: (r.phones as string[] | undefined)?.[0],
            open: st?.open,
            statusKnown: !!st,
            menu: categories.map((c) => ({
              id: c.id, name: c.name,
              items: items.filter((i) => i.categoryId === c.id).map((i) => ({
                id: i.id, name: i.name, description: i.description, price: i.price,
                tags: i.tags, available: i.available, photo: i.photoUrl,
              })),
            })),
          };
        }
      } catch { /* ignore — fall back to mock */ }

      // 2) Fall back to mock demo restaurants
      if (!v) {
        const listing = getListingBySlug(slug);
        if (listing?.menu?.length) {
          const st = getLiveStatusFr(listing.hours);
          v = {
            name: listing.name, slug: listing.slug, area: listing.area,
            rating: listing.rating, reviewCount: listing.reviewCount,
            phone: listing.contact.phone, open: st.open, statusKnown: true,
            menu: listing.menu.map((c) => ({
              id: c.id, name: c.name,
              items: c.items.map((i) => ({
                id: i.id, name: i.name, description: i.description ?? "", price: i.price,
                tags: i.tags, available: i.available !== false, photo: i.photo,
              })),
            })),
          };
        }
      }

      if (!cancelled) {
        setView(v);
        setActive(v?.menu[0]?.id ?? "");
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [slug]);

  // Scroll-spy
  useEffect(() => {
    if (!view) return;
    const ids = view.menu.map((c) => c.id);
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
  }, [view]);

  function jump(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (loading) {
    return <div style={{ maxWidth: 1040, margin: "0 auto", padding: "5rem 2rem", textAlign: "center", color: "var(--c-text-4)", fontWeight: 600 }}>Chargement de la carte…</div>;
  }
  if (!view) {
    return (
      <div style={{ maxWidth: 1040, margin: "0 auto", padding: "5rem 2rem", textAlign: "center" }}>
        <UtensilsCrossed size={36} strokeWidth={1.5} style={{ color: "var(--c-text-4)", marginBottom: 12 }} />
        <p style={{ fontWeight: 800, fontSize: 20, color: "var(--c-text)", marginBottom: 6 }}>Menu introuvable</p>
        <p style={{ fontSize: 14, color: "var(--c-text-3)" }}>Ce restaurant n'existe pas ou n'a pas encore de carte.</p>
      </div>
    );
  }

  const totalDishes = view.menu.reduce((n, c) => n + c.items.length, 0);

  return (
    <div style={{ maxWidth: 1040, margin: "0 auto", padding: "0 clamp(1rem,4vw,2.5rem) 4rem" }}>

      {/* ══ HEADER ═════════════════════════════════════════════ */}
      <div style={{ marginTop: 12, borderRadius: 24, overflow: "hidden", border: "1px solid var(--c-line)", background: `radial-gradient(ellipse 90% 120% at 12% 0%, color-mix(in srgb, var(--c-accent) 15%, transparent) 0%, transparent 58%), linear-gradient(180deg, var(--c-accent-faint) 0%, var(--c-surface) 100%)`, boxShadow: "var(--s-sm)", padding: "clamp(1.5rem,4vw,2.25rem) clamp(1.25rem,4vw,2.5rem)" }}>
        <Link href={`/restaurants/${view.slug}`} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12.5, color: "var(--c-text-3)", textDecoration: "none", fontWeight: 600, marginBottom: 14 }}>
          <ChevronLeft size={14} /> Retour à la fiche
        </Link>
        <p style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.16em", color: "var(--c-accent)", marginBottom: 8 }}>
          La Carte · {totalDishes} plats
        </p>
        <h1 className="ts-display" style={{ fontSize: "clamp(2rem,5vw,3.25rem)", color: "var(--c-text)", lineHeight: 1.03, marginBottom: 12 }}>{view.name}</h1>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 16px" }}>
          {view.rating !== undefined && (
            <>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <Star size={14} fill="var(--c-star)" style={{ color: "var(--c-star)" }} />
                <span style={{ fontWeight: 800, fontSize: 13, color: "var(--c-text-2)" }}>{view.rating.toFixed(1)}</span>
                {view.reviewCount !== undefined && <span style={{ fontSize: 12.5, color: "var(--c-text-4)" }}>· {view.reviewCount} avis</span>}
              </span>
              <span style={{ color: "var(--c-line-2)" }}>·</span>
            </>
          )}
          {view.area && (
            <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: "var(--c-text-3)" }}>
              <MapPin size={12} style={{ color: "var(--c-accent)" }} /> {view.area}
            </span>
          )}
          {view.statusKnown && (
            <>
              <span style={{ color: "var(--c-line-2)" }}>·</span>
              <span style={{ fontSize: 12.5, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: view.open ? "var(--c-green-bg)" : "var(--c-red-bg)", color: view.open ? "var(--c-green)" : "var(--c-red)" }}>
                {view.open ? "Ouvert" : "Fermé"}
              </span>
            </>
          )}
        </div>
      </div>

      {/* ══ EMPTY MENU ════════════════════════════════════════ */}
      {totalDishes === 0 ? (
        <div style={{ marginTop: 24, padding: "3rem 2rem", textAlign: "center", borderRadius: 20, background: "var(--c-surface)", border: "1px solid var(--c-line)" }}>
          <ClipboardList size={30} strokeWidth={1.5} style={{ color: "var(--c-text-4)", marginBottom: 10 }} />
          <p style={{ fontWeight: 700, fontSize: 16, color: "var(--c-text)" }}>La carte arrive bientôt</p>
          <p style={{ fontSize: 13, color: "var(--c-text-4)", marginTop: 4 }}>Ce restaurant n'a pas encore ajouté de plats.</p>
        </div>
      ) : (
        <div className="menu-cols" style={{ marginTop: 24 }}>
          {/* ── Left: categories ─────────────────────────────── */}
          <aside className="menu-side">
            <div style={{ background: "var(--c-surface)", borderRadius: 18, border: "1px solid var(--c-line)", boxShadow: "var(--s-xs)", padding: 10 }}>
              <p className="menu-cat-header" style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--c-text-4)", padding: "8px 10px 10px" }}>Catégories</p>
              <div className="menu-catlist">
                {view.menu.map((c) => {
                  const on = active === c.id;
                  const CatIcon = catIcon(c.name);
                  return (
                    <button key={c.id} onClick={() => jump(c.id)}
                      style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 12, cursor: "pointer", textAlign: "left", border: `1px solid ${on ? "var(--c-accent-subtle)" : "transparent"}`, background: on ? "var(--c-accent-faint)" : "transparent", transition: "all 0.15s ease", whiteSpace: "nowrap" }}>
                      <CatIcon size={16} style={{ color: on ? "var(--c-accent)" : "var(--c-text-3)", flexShrink: 0 }} />
                      <span style={{ flex: 1, fontSize: 13.5, fontWeight: on ? 800 : 600, color: on ? "var(--c-accent)" : "var(--c-text-2)" }}>{c.name}</span>
                      <span className="menu-catcount" style={{ fontSize: 11, fontWeight: 700, padding: "1px 7px", borderRadius: 999, background: on ? "var(--c-accent)" : "var(--c-tint)", color: on ? "white" : "var(--c-text-4)" }}>{c.items.length}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* ── Right: dishes ────────────────────────────────── */}
          <div>
            {view.menu.map((cat) => {
              const CatIcon = catIcon(cat.name);
              return (
              <section key={cat.id} id={cat.id} style={{ scrollMarginTop: 80, marginBottom: "2.5rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  <CatIcon size={22} strokeWidth={1.75} style={{ color: "var(--c-accent)" }} />
                  <h2 className="ts-display" style={{ fontSize: "clamp(1.4rem,3vw,1.75rem)", color: "var(--c-text)" }}>{cat.name}</h2>
                  <div style={{ flex: 1, height: 1, background: "var(--c-line)" }} />
                </div>

                <div style={{ background: "var(--c-surface)", borderRadius: 18, border: "1px solid var(--c-line)", boxShadow: "var(--s-xs)", overflow: "hidden" }}>
                  {cat.items.map((item, i) => {
                    const unavailable = item.available === false;
                    return (
                      <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderTop: i === 0 ? "none" : "1px solid var(--c-line)", opacity: unavailable ? 0.62 : 1 }}>
                        <div style={{ width: 66, height: 66, borderRadius: 14, overflow: "hidden", flexShrink: 0, background: "var(--c-tint)", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          {item.photo ? (
                            <img src={item.photo} alt={item.name} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: unavailable ? "grayscale(0.7)" : "none" }} />
                          ) : (
                            <CatIcon size={24} strokeWidth={1.5} style={{ color: "var(--c-text-4)", opacity: unavailable ? 0.5 : 0.8 }} aria-hidden />
                          )}
                        </div>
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
                            <p style={{ fontSize: 12.5, color: "var(--c-text-4)", lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as const }}>{item.description}</p>
                          )}
                        </div>
                        <span style={{ flexShrink: 0, fontWeight: 800, fontSize: 15, color: unavailable ? "var(--c-text-4)" : "var(--c-accent)", textDecoration: unavailable ? "line-through" : "none", whiteSpace: "nowrap" }}>{xof(item.price)}</span>
                      </div>
                    );
                  })}
                </div>
              </section>
              );
            })}

            {/* Footer CTA */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, padding: "1.75rem 1.5rem", borderRadius: 20, background: "var(--c-tint)", border: "1px solid var(--c-line)", textAlign: "center" }}>
              <p style={{ fontSize: 14, color: "var(--c-text-3)", maxWidth: "38ch", lineHeight: 1.6 }}>
                Une envie ? Appelez <strong style={{ color: "var(--c-text)" }}>{view.name}</strong> pour réserver.
              </p>
              {view.phone && (
                <a href={`tel:${view.phone}`} style={{ display: "flex", alignItems: "center", gap: 8, padding: "11px 22px", borderRadius: 13, background: "var(--c-accent)", color: "white", fontSize: 14, fontWeight: 700, textDecoration: "none", boxShadow: "0 5px 16px color-mix(in srgb, var(--c-accent) 28%, transparent)" }}>
                  <Phone size={15} /> Appeler le restaurant
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
