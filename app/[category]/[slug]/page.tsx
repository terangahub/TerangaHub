"use client";
import { notFound } from "next/navigation";
import { use, useState, useEffect } from "react";
import Link from "next/link";
import {
  Phone, MessageCircle, Globe, MapPin, Heart, Star, ChevronLeft, X,
  Check, PenLine, BadgeCheck, ChevronRight,
} from "lucide-react";
import { getListingBySlug, mockUser } from "@/lib/mock-data";
import { formatDistance, getDistanceKm, DAKAR_CENTER, getLiveStatusFr } from "@/lib/utils";
import MenuSection from "@/components/listing/MenuSection";
import HoursTable from "@/components/listing/HoursTable";
import ReviewList from "@/components/listing/ReviewList";

const xof = (n: number) =>
  new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(n);

const CAT_LABEL: Record<string, string> = { restaurants: "Restaurants", hotels: "Hôtels", activities: "Activités" };

/* ── Brand icons ──────────────────────────────────────────── */
function IgIcon({ s = 16 }: { s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="#E1306C" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x={2} y={2} width={20} height={20} rx={5} ry={5} /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1={17.5} y1={6.5} x2={17.51} y2={6.5} /></svg>;
}
function FbIcon({ s = 16 }: { s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6 4.39 10.97 10.13 11.85v-8.38H7.08v-3.47h3.05V9.43c0-3 1.79-4.67 4.53-4.67 1.31 0 2.69.24 2.69.24v2.95h-1.52c-1.49 0-1.96.93-1.96 1.87v2.25h3.33l-.53 3.47h-2.8v8.38C19.61 23.04 24 18.07 24 12.07z" /></svg>;
}
function SnapIcon({ s = 16 }: { s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="#F5B800"><path d="M12.17 2c1.9.01 3.72.86 4.55 2.7.3.66.3 1.42.3 2.14v1.28c.28.16.6.24.9.22.36-.02.65-.16.94-.35.16-.1.34-.13.5-.06.28.12.4.48.2.74-.24.32-.66.44-1 .58-.32.13-.66.24-.94.44-.16.12-.2.24-.15.44.24.94.68 1.83 1.4 2.5.5.46 1.1.8 1.76.98.28.08.42.38.3.64-.22.44-.78.5-1.18.62-.26.08-.53.15-.7.38-.1.14-.14.32-.18.5-.06.28-.3.44-.58.4-.42-.06-.83-.15-1.26-.1-.4.04-.74.24-1.05.48-.6.48-1.22 1-2.02 1.14-.42.08-.86.06-1.28.02-.72-.08-1.32-.44-1.9-.85-.42-.3-.86-.55-1.4-.55-.5 0-.94.22-1.34.5-.44.32-.9.6-1.44.68-.32.05-.6-.14-.66-.44-.04-.2-.08-.4-.2-.56-.18-.24-.47-.3-.74-.38-.4-.12-.96-.18-1.18-.62-.12-.26.02-.56.3-.64.66-.18 1.26-.52 1.76-.98.72-.67 1.16-1.56 1.4-2.5.05-.2.02-.32-.15-.44-.28-.2-.62-.31-.94-.44-.34-.14-.76-.26-1-.58-.2-.26-.08-.62.2-.74.16-.07.34-.04.5.06.29.19.58.33.94.35.3.02.62-.06.9-.22V6.84c0-.72 0-1.48.3-2.14C8.45 2.86 10.27 2 12.17 2z" /></svg>;
}
function TtIcon({ s = 16 }: { s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="var(--c-text)"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.77 1.52V6.75a4.85 4.85 0 01-1-.06z" /></svg>;
}

/* ── Gallery modal ────────────────────────────────────────── */
function GalleryModal({ photos, start, onClose }: { photos: { url: string; alt: string }[]; start: number; onClose: () => void }) {
  const [idx, setIdx] = useState(start);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setIdx((i) => (i + 1) % photos.length);
      if (e.key === "ArrowLeft") setIdx((i) => (i - 1 + photos.length) % photos.length);
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [photos.length, onClose]);
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(10,8,6,0.96)", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <button onClick={onClose} style={{ position: "absolute", top: 20, right: 20, width: 42, height: 42, borderRadius: "50%", background: "rgba(255,255,255,0.12)", border: "none", color: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><X size={18} /></button>
      <button onClick={(e) => { e.stopPropagation(); setIdx((i) => (i - 1 + photos.length) % photos.length); }} style={{ position: "absolute", left: 16, width: 46, height: 46, borderRadius: "50%", background: "rgba(255,255,255,0.12)", border: "none", color: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><ChevronLeft size={22} /></button>
      <img src={photos[idx]?.url} alt={photos[idx]?.alt} onClick={(e) => e.stopPropagation()} style={{ maxWidth: "92vw", maxHeight: "86vh", objectFit: "contain", borderRadius: 14 }} />
      <button onClick={(e) => { e.stopPropagation(); setIdx((i) => (i + 1) % photos.length); }} style={{ position: "absolute", right: 16, width: 46, height: 46, borderRadius: "50%", background: "rgba(255,255,255,0.12)", border: "none", color: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><ChevronLeft size={22} style={{ transform: "rotate(180deg)" }} /></button>
      <div style={{ position: "absolute", bottom: 24, color: "rgba(255,255,255,0.6)", fontSize: 13, fontWeight: 600 }}>{idx + 1} / {photos.length}</div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════ */
export default function DetailPage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = use(params);
  const listing = getListingBySlug(slug);

  const [saved, setSaved]     = useState(listing ? mockUser.savedListings.includes(listing.id) : false);
  const [tab, setTab]         = useState("");
  const [gallery, setGallery] = useState<number | null>(null);
  const [heroIdx, setHeroIdx] = useState(0);

  if (!listing || listing.category !== category) notFound();

  const dist    = formatDistance(getDistanceKm(DAKAR_CENTER, listing.coordinates));
  const status  = getLiveStatusFr(listing.hours);
  const photos  = listing.photos;
  const heroImg = photos[heroIdx] ?? photos[0];
  const features = Array.from(new Set([...(listing.tags ?? []), ...(listing.amenities ?? [])]));

  // Section tabs — Menu first (the primary reflex / QR target)
  const tabs: { id: string; label: string }[] = [];
  if (listing.menu?.length)                  tabs.push({ id: "menu",  label: "Menu" });
  else if (listing.roomTypes?.length)        tabs.push({ id: "rooms", label: "Chambres" });
  else if (listing.activitySchedule?.length) tabs.push({ id: "sched", label: "Séances" });
  tabs.push({ id: "hours",  label: "Horaires" });
  tabs.push({ id: "avis",   label: "Avis" });
  tabs.push({ id: "photos", label: "Photos" });
  const active = tab || tabs[0].id;

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "1.5rem clamp(1.25rem,4vw,2.5rem) 4rem" }}>
      {gallery !== null && <GalleryModal photos={photos} start={gallery} onClose={() => setGallery(null)} />}

      {/* ══ BREADCRUMB ═════════════════════════════════════════ */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "var(--c-text-4)", marginBottom: 16, flexWrap: "wrap" }}>
        <Link href={`/${listing.category}`} style={{ color: "var(--c-text-4)", textDecoration: "none" }}>{CAT_LABEL[listing.category]}</Link>
        <ChevronRight size={12} />
        <span>Dakar</span>
        <ChevronRight size={12} />
        <span style={{ color: "var(--c-accent)", fontWeight: 600 }}>{listing.name}</span>
      </div>

      {/* ══ TITLE ROW ══════════════════════════════════════════ */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
        <div>
          <h1 style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 800, fontSize: "clamp(1.6rem,3.6vw,2.4rem)", color: "var(--c-text)", letterSpacing: "-0.03em", lineHeight: 1.1 }}>
            {listing.name}
            <MapPin size={20} style={{ color: "var(--c-accent)", flexShrink: 0 }} />
          </h1>
          <p style={{ fontSize: 13, color: "var(--c-text-4)", marginTop: 6 }}>{listing.area} · Dakar · {dist}</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 12px", borderRadius: 999, background: "var(--c-tint)", border: "1px solid var(--c-line)" }}>
            <Star size={13} fill="var(--c-star)" style={{ color: "var(--c-star)" }} />
            <span style={{ fontWeight: 800, fontSize: 13, color: "var(--c-text-2)" }}>{listing.rating.toFixed(1)}</span>
            <span style={{ fontSize: 12, color: "var(--c-text-4)" }}>· {listing.reviewCount} avis</span>
          </span>
          {listing.contact.phone && (
            <a href={`tel:${listing.contact.phone}`} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 999, background: "var(--c-tint)", border: "1px solid var(--c-line)", color: "var(--c-text-2)", fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
              <Phone size={12} style={{ color: "var(--c-accent)" }} /> {listing.contact.phone}
            </a>
          )}
        </div>
      </div>

      {/* ══ TWO COLUMNS ════════════════════════════════════════ */}
      <div className="detail-cols" style={{ marginBottom: 24 }}>

        {/* ── Left: photo + thumbnails ─────────────────────── */}
        <div>
          <button
            onClick={() => setGallery(heroIdx)}
            style={{ display: "block", width: "100%", border: "none", padding: 0, cursor: "pointer", borderRadius: 22, overflow: "hidden", position: "relative", aspectRatio: "4/3", background: "var(--c-tint)", boxShadow: "var(--s-md)" }}
          >
            <img src={heroImg?.url} alt={listing.name} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
          </button>

          {photos.length > 1 && (
            <div style={{ display: "flex", gap: 8, marginTop: 10, overflowX: "auto", msOverflowStyle: "none", scrollbarWidth: "none" }}>
              {photos.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => setHeroIdx(i)}
                  style={{
                    flexShrink: 0, width: 74, height: 58, borderRadius: 12, overflow: "hidden",
                    border: `2px solid ${i === heroIdx ? "var(--c-accent)" : "transparent"}`,
                    padding: 0, cursor: "pointer", position: "relative", background: "var(--c-tint)",
                    opacity: i === heroIdx ? 1 : 0.7, transition: "all 0.15s ease",
                  }}
                >
                  <img src={p.url} alt={p.alt} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Right: info card ─────────────────────────────── */}
        <div style={{ background: "var(--c-surface)", borderRadius: 20, border: "1px solid var(--c-line)", boxShadow: "var(--s-sm)", padding: "22px" }}>
          {listing.description && (
            <p style={{ fontSize: 14, color: "var(--c-text-2)", lineHeight: 1.6, marginBottom: 20 }}>{listing.description}</p>
          )}

          {/* Services & caractéristiques */}
          {features.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.09em", color: "var(--c-text-4)", marginBottom: 10 }}>
                Services & caractéristiques
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                {features.map((f) => (
                  <span key={f} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 999, background: "var(--c-tint)", border: "1px solid var(--c-line)", fontSize: 12.5, fontWeight: 600, color: "var(--c-text-2)" }}>
                    <Check size={12} style={{ color: "var(--c-green)" }} /> {f}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Status */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: status.open ? "var(--c-green)" : "var(--c-red)", boxShadow: `0 0 8px ${status.open ? "var(--c-green)" : "var(--c-red)"}` }} />
            <span style={{ fontSize: 14, fontWeight: 700, color: status.open ? "var(--c-green)" : "var(--c-red)" }}>
              {status.open ? "Ouvert" : "Fermé"}
            </span>
            <span style={{ fontSize: 13, color: "var(--c-text-3)" }}>· {status.text}</span>
          </div>

          {/* Favoris + Écrire un avis */}
          <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
            <button
              onClick={() => setSaved((s) => !s)}
              style={{ flex: 1, minWidth: 150, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px 16px", borderRadius: 13, fontSize: 13.5, fontWeight: 700, cursor: "pointer",
                background: saved ? "var(--c-accent)" : "var(--c-surface)",
                color: saved ? "white" : "var(--c-text-2)",
                border: `1.5px solid ${saved ? "var(--c-accent)" : "var(--c-line-2)"}`,
                boxShadow: saved ? "0 4px 14px rgba(176,114,66,0.28)" : "none",
                transition: "all 0.18s ease",
              }}
            >
              <Heart size={15} fill={saved ? "white" : "none"} style={{ color: saved ? "white" : "var(--c-text-3)" }} />
              {saved ? "Dans mes favoris" : "Ajouter aux favoris"}
            </button>
            <button
              onClick={() => setTab("avis")}
              style={{ flex: 1, minWidth: 150, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "11px 16px", borderRadius: 13, fontSize: 13.5, fontWeight: 700, cursor: "pointer", background: "var(--c-surface)", color: "var(--c-text-2)", border: "1.5px solid var(--c-line-2)", transition: "all 0.18s ease" }}
            >
              <PenLine size={14} style={{ color: "var(--c-accent)" }} /> Donner un avis
            </button>
          </div>

          {/* Social — icon only */}
          {(listing.social.instagram || listing.social.facebook || listing.social.snapchat || listing.social.tiktok || listing.contact.website || listing.contact.whatsapp) && (
            <div style={{ paddingTop: 16, borderTop: "1px solid var(--c-line)", display: "flex", flexWrap: "wrap", gap: 8 }}>
              {listing.social.instagram && <SocialIcon href={`https://instagram.com/${listing.social.instagram.replace("@","")}`} icon={<IgIcon s={17} />} label="Instagram" />}
              {listing.social.facebook && <SocialIcon href={`https://facebook.com/${listing.social.facebook}`} icon={<FbIcon s={17} />} label="Facebook" />}
              {listing.social.snapchat && <SocialIcon href={`https://snapchat.com/add/${listing.social.snapchat}`} icon={<SnapIcon s={17} />} label="Snapchat" />}
              {listing.social.tiktok && <SocialIcon href={`https://tiktok.com/${listing.social.tiktok}`} icon={<TtIcon s={17} />} label="TikTok" />}
              {listing.contact.whatsapp && <SocialIcon href={`https://wa.me/${listing.contact.whatsapp.replace(/\D/g,"")}`} icon={<MessageCircle size={16} style={{ color: "#25D366" }} />} label="WhatsApp" />}
              {listing.contact.website && <SocialIcon href={listing.contact.website} icon={<Globe size={16} style={{ color: "var(--c-accent)" }} />} label="Site web" />}
            </div>
          )}
        </div>
      </div>

      {/* ══ SECTION BUTTONS ════════════════════════════════════ */}
      <div style={{ display: "flex", gap: 8, overflowX: "auto", msOverflowStyle: "none", scrollbarWidth: "none", marginBottom: 20 }}>
        {tabs.map((t) => {
          const on = active === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flexShrink: 0, padding: "11px 20px", borderRadius: 13,
                fontSize: 13.5, fontWeight: 700, cursor: "pointer",
                letterSpacing: "-0.01em",
                border: `1.5px solid ${on ? "var(--c-accent)" : "var(--c-line-2)"}`,
                background: on ? "var(--c-accent)" : "var(--c-surface)",
                color: on ? "white" : "var(--c-text-2)",
                boxShadow: on ? "0 4px 14px rgba(176,114,66,0.26)" : "none",
                transition: "all 0.18s ease",
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ══ ACTIVE SECTION ═════════════════════════════════════ */}
      <div key={active} className="anim-fade-up" style={{ background: "var(--c-surface)", borderRadius: 22, border: "1px solid var(--c-line)", boxShadow: "var(--s-sm)", padding: "clamp(1.25rem,3vw,2rem)" }}>

        {active === "menu" && listing.menu && <MenuSection menu={listing.menu} />}

        {active === "rooms" && listing.roomTypes && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {listing.roomTypes.map((room) => (
              <div key={room.id} style={{ display: "flex", gap: 16, padding: 18, borderRadius: 18, background: "var(--c-tint)", border: "1px solid var(--c-line)" }}>
                {room.photo && (
                  <div style={{ width: 108, height: 84, borderRadius: 14, overflow: "hidden", flexShrink: 0, background: "var(--c-tint-2)", position: "relative" }}>
                    <img src={room.photo} alt={room.name} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
                    <p style={{ fontWeight: 700, fontSize: 15, color: "var(--c-text)" }}>{room.name}</p>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <p style={{ fontWeight: 800, fontSize: 16, color: "var(--c-accent)", whiteSpace: "nowrap" }}>{xof(room.pricePerNight)}</p>
                      <p style={{ fontSize: 11, color: "var(--c-text-4)" }}>/ nuit</p>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, color: "var(--c-text-3)", lineHeight: 1.5, margin: "4px 0 10px" }}>{room.description}</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                    {room.amenities.map((a) => (
                      <span key={a} style={{ fontSize: 10, padding: "3px 8px", borderRadius: 6, background: "var(--c-surface)", color: "var(--c-text-3)", fontWeight: 500, border: "1px solid var(--c-line)" }}>{a}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {active === "sched" && listing.activitySchedule && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {listing.activitySchedule.map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 18px", borderRadius: 16, background: "var(--c-tint)", border: "1px solid var(--c-line)" }}>
                <div>
                  {s.date && <p style={{ fontSize: 11, color: "var(--c-text-4)", marginBottom: 3, fontWeight: 500 }}>{new Date(s.date).toLocaleDateString("fr-FR", { weekday: "long", month: "long", day: "numeric" })}</p>}
                  <p style={{ fontWeight: 700, fontSize: 15, color: "var(--c-text)" }}>{s.time} <span style={{ fontWeight: 400, color: "var(--c-text-3)", fontSize: 13 }}>· {s.duration}</span></p>
                </div>
                {s.spots !== undefined && (
                  <span style={{ fontSize: 12, fontWeight: 700, padding: "5px 12px", borderRadius: 999, background: s.spots < 3 ? "var(--c-red-bg)" : "var(--c-surface)", color: s.spots < 3 ? "var(--c-red)" : "var(--c-text-3)", border: "1px solid var(--c-line)" }}>{s.spots} places</span>
                )}
              </div>
            ))}
          </div>
        )}

        {active === "hours" && (
          <div style={{ maxWidth: 480 }}><HoursTable hours={listing.hours} /></div>
        )}

        {active === "photos" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 10 }}>
            {photos.map((p, i) => (
              <button key={p.id} onClick={() => setGallery(i)} style={{ border: "none", padding: 0, cursor: "pointer", overflow: "hidden", borderRadius: 14, position: "relative", aspectRatio: "1", background: "var(--c-tint)" }}>
                <img src={p.url} alt={p.alt} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.4s ease" }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.transform = "scale(1.06)")}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.transform = "scale(1)")}
                />
              </button>
            ))}
          </div>
        )}

        {active === "avis" && <ReviewList reviews={listing.reviews} avgRating={listing.rating} />}
      </div>

      {/* ══ TRUST BADGE (compact, bottom) ══════════════════════ */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", borderRadius: 16, background: "var(--c-accent-faint)", border: "1px solid var(--c-accent-subtle)", marginTop: 24 }}>
        <BadgeCheck size={20} style={{ color: "var(--c-accent)", flexShrink: 0 }} />
        <p style={{ fontSize: 12.5, color: "var(--c-text-3)", lineHeight: 1.5 }}>
          <span style={{ fontWeight: 700, color: "var(--c-text-2)" }}>Approuvé par Teranga Spot</span> — visité et validé par notre équipe.
        </p>
      </div>
    </div>
  );
}

/* ── Social icon button ───────────────────────────────────── */
function SocialIcon({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <a
      href={href} target="_blank" rel="noopener noreferrer"
      aria-label={label} title={label}
      style={{ width: 38, height: 38, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--c-tint)", border: "1px solid var(--c-line)", textDecoration: "none", transition: "all 0.15s ease" }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--c-tint-2)"; (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--c-tint)"; (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}
    >
      {icon}
    </a>
  );
}
