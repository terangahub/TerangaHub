"use client";
import Link from "next/link";
import Image from "next/image";
import { Heart, MapPin, Star } from "lucide-react";
import { useState } from "react";
import type { Listing } from "@/lib/types";
import { getDistanceKm, formatDistance, priceLevelLabel, DAKAR_CENTER, isOpenNow } from "@/lib/utils";
import { mockUser } from "@/lib/mock-data";

interface Props {
  listing: Listing;
  userCoords?: { lat: number; lng: number };
  variant?: "default" | "wide" | "compact";
}

/* ── Shared inline style helpers ───────────────────────────── */
const imgBox = (ratio: string): React.CSSProperties => ({
  position: "relative",
  width: "100%",
  aspectRatio: ratio,
  overflow: "hidden",
  display: "block",
  background: "var(--c-tint)",          /* placeholder while loading */
  flexShrink: 0,
});

const overlayBottom: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  background: "linear-gradient(to top, rgba(20,16,12,.72) 0%, rgba(20,16,12,.28) 42%, transparent 68%)",
  pointerEvents: "none",
};

export default function ListingCard({ listing, userCoords, variant = "default" }: Props) {
  const [saved, setSaved] = useState(mockUser.savedListings.includes(listing.id));
  const dist  = formatDistance(getDistanceKm(userCoords ?? DAKAR_CENTER, listing.coordinates));
  const open  = isOpenNow(listing.hours);
  const photo = listing.photos.find((p) => p.isOfficial) ?? listing.photos[0];

  /* ── Save button ─────────────────────────────────────────── */
  const SaveBtn = () => (
    <button
      onClick={(e) => { e.preventDefault(); setSaved((s) => !s); }}
      aria-label={saved ? "Remove from saved" : "Save"}
      style={{
        position: "absolute",
        top: 12,
        right: 12,
        width: 32,
        height: 32,
        borderRadius: "50%",
        background: "rgba(255,255,255,0.88)",
        backdropFilter: "blur(6px)",
        border: "none",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 1px 4px rgba(0,0,0,.14)",
        transition: "transform 0.15s ease",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.12)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
    >
      <Heart
        size={13}
        fill={saved ? "#E05C4A" : "none"}
        style={{ color: saved ? "#E05C4A" : "#6B6B6B" }}
      />
    </button>
  );

  /* ── Open pill ───────────────────────────────────────────── */
  const OpenPill = () => (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        fontSize: 10,
        fontWeight: 700,
        padding: "2px 8px",
        borderRadius: 999,
        background: open ? "var(--c-green-bg)" : "var(--c-red-bg)",
        color: open ? "var(--c-green)" : "var(--c-red)",
      }}
    >
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: open ? "var(--c-green)" : "var(--c-red)", flexShrink: 0 }} />
      {open ? "Open" : "Closed"}
    </span>
  );

  /* ══ COMPACT ═══════════════════════════════════════════════ */
  if (variant === "compact") {
    return (
      <Link
        href={`/${listing.category}/${listing.slug}`}
        style={{ display: "block", minWidth: 0, textDecoration: "none" }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "14px 0",
            borderBottom: "1px solid var(--c-line)",
          }}
        >
          {/* Thumb */}
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: 12,
              overflow: "hidden",
              flexShrink: 0,
              background: "var(--c-tint)",
              position: "relative",
            }}
          >
            {photo?.url && (
              <Image src={photo.url} alt={photo.alt || listing.name} fill sizes="68px" style={{ objectFit: "cover" }} />
            )}
          </div>

          {/* Text */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontWeight: 600, fontSize: 14, color: "var(--c-text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {listing.name}
            </p>
            <p style={{ fontSize: 12, color: "var(--c-text-3)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {listing.area} · {dist}
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
              <OpenPill />
              <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 11, color: "var(--c-text-4)" }}>
                <Star size={10} fill="var(--c-star)" style={{ color: "var(--c-star)" }} />
                {listing.rating.toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  /* ══ WIDE (cinematic hero) ══════════════════════════════════ */
  if (variant === "wide") {
    return (
      <Link
        href={`/${listing.category}/${listing.slug}`}
        style={{ display: "block", minWidth: 0, textDecoration: "none" }}
      >
        <div
          style={{
            borderRadius: 20,
            overflow: "hidden",
            boxShadow: "var(--s-md)",
            background: "var(--c-surface)",
            width: "100%",
            transition: "box-shadow 0.25s ease, transform 0.25s ease",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--s-lg)";
            (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--s-md)";
            (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
          }}
        >
          <div style={{ ...imgBox("16/7"), borderRadius: 0 }}>
            {photo?.url && (
              <Image src={photo.url} alt={photo.alt || listing.name} fill sizes="(max-width: 768px) 100vw, 900px" style={{ objectFit: "cover" }} />
            )}
            <div style={overlayBottom} />
            <SaveBtn />

            {/* Top-left badge */}
            <div style={{ position: "absolute", top: 16, left: 16 }}><OpenPill /></div>

            {/* Bottom text */}
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "1.5rem 1.75rem" }}>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                {listing.tags.slice(0, 3).map((t) => (
                  <span key={t} style={{ fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.75)", textTransform: "uppercase", letterSpacing: "0.08em" }}>{t}</span>
                ))}
              </div>
              <h3 style={{ fontWeight: 700, color: "white", fontSize: "clamp(1.25rem, 2.5vw, 1.875rem)", lineHeight: 1.2, marginBottom: 8 }}>
                {listing.name}
              </h3>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 4, color: "rgba(255,255,255,.90)", fontSize: 13 }}>
                  <Star size={12} fill="white" style={{ color: "white" }} />
                  <span style={{ fontWeight: 600 }}>{listing.rating.toFixed(1)}</span>
                  <span style={{ color: "rgba(255,255,255,.50)", fontSize: 12 }}>({listing.reviewCount})</span>
                </span>
                <span style={{ color: "rgba(255,255,255,.35)", fontSize: 12 }}>·</span>
                <span style={{ display: "flex", alignItems: "center", gap: 4, color: "rgba(255,255,255,.70)", fontSize: 12 }}>
                  <MapPin size={10} /> {dist} · {listing.area}
                </span>
                <span style={{ color: "rgba(255,255,255,.35)", fontSize: 12 }}>·</span>
                <span style={{ color: "rgba(255,255,255,.70)", fontSize: 12 }}>{priceLevelLabel(listing.priceLevel)}</span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  /* ══ DEFAULT (standard card) ════════════════════════════════ */
  return (
    <Link
      href={`/${listing.category}/${listing.slug}`}
      style={{ display: "block", minWidth: 0, textDecoration: "none" }}
    >
      <div
        style={{
          borderRadius: 20,
          overflow: "hidden",
          background: "var(--c-surface)",
          boxShadow: "var(--s-sm)",
          width: "100%",
          transition: "box-shadow 0.25s ease, transform 0.25s ease",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--s-md)";
          (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLDivElement).style.boxShadow = "var(--s-sm)";
          (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
        }}
      >
        {/* Image */}
        <div style={imgBox("4/3")}>
          {photo?.url && (
            <Image src={photo.url} alt={photo.alt || listing.name} fill sizes="(max-width: 640px) 92vw, (max-width: 1024px) 40vw, 260px" style={{ objectFit: "cover", transition: "transform 0.5s ease" }} />
          )}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,.12) 0%, transparent 50%)", pointerEvents: "none" }} />
          <SaveBtn />
          <div style={{ position: "absolute", top: 10, left: 10 }}><OpenPill /></div>
        </div>

        {/* Info */}
        <div style={{ padding: "14px 16px 16px" }}>
          {/* Tags */}
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 8 }}>
            {listing.tags.slice(0, 2).map((t) => (
              <span
                key={t}
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.07em",
                  padding: "2px 7px",
                  borderRadius: 4,
                  background: "var(--c-accent-faint)",
                  color: "var(--c-accent)",
                }}
              >
                {t}
              </span>
            ))}
          </div>

          <h3 style={{ fontWeight: 600, fontSize: 15, color: "var(--c-text)", lineHeight: 1.35, marginBottom: 4 }}>
            {listing.name}
          </h3>
          <p style={{ fontSize: 12, color: "var(--c-text-4)", display: "flex", alignItems: "center", gap: 3, marginBottom: 8 }}>
            <MapPin size={10} />
            {listing.area} · {dist}
          </p>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12 }}>
              <Star size={11} fill="var(--c-star)" style={{ color: "var(--c-star)" }} />
              <span style={{ fontWeight: 600, color: "var(--c-text-2)" }}>{listing.rating.toFixed(1)}</span>
              <span style={{ color: "var(--c-text-4)" }}>({listing.reviewCount})</span>
            </div>
            <span style={{ fontSize: 12, color: "var(--c-text-4)" }}>{priceLevelLabel(listing.priceLevel)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
