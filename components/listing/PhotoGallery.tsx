"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, X, Shield, Users } from "lucide-react";
import type { Photo } from "@/lib/types";

export default function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [current, setCurrent]   = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [tab, setTab]           = useState<"all" | "official" | "community">("all");

  const official  = photos.filter((p) => p.isOfficial);
  const community = photos.filter((p) => !p.isOfficial);
  const filtered  = tab === "all" ? photos : tab === "official" ? official : community;
  const hero      = photos[current];

  return (
    <div>
      {/* Hero */}
      <div className="relative overflow-hidden" style={{ aspectRatio: "16/8", background: "var(--c-tint)" }}>
        <img
          src={hero?.url}
          alt={hero?.alt}
          className="w-full h-full object-cover cursor-pointer transition-all duration-500"
          onClick={() => setLightbox(current)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent pointer-events-none" />

        {/* Arrows */}
        {photos.length > 1 && (
          <>
            <button
              onClick={() => setCurrent((c) => (c - 1 + photos.length) % photos.length)}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{ background: "rgba(255,255,255,0.85)", color: "var(--c-text-2)", boxShadow: "var(--s-sm)" }}
              aria-label="Previous"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => setCurrent((c) => (c + 1) % photos.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{ background: "rgba(255,255,255,0.85)", color: "var(--c-text-2)", boxShadow: "var(--s-sm)" }}
              aria-label="Next"
            >
              <ChevronRight size={16} />
            </button>
          </>
        )}

        {/* Count + official badge */}
        <div className="absolute bottom-3 right-4 px-3 py-1 rounded-full text-[11px] font-semibold text-white" style={{ background: "rgba(0,0,0,0.45)" }}>
          {current + 1} / {photos.length}
        </div>
        {hero?.isOfficial && (
          <div className="absolute bottom-3 left-4 flex items-center gap-1 px-2.5 py-1 rounded-full text-white text-[10px] font-semibold" style={{ background: "rgba(0,0,0,0.45)" }}>
            <Shield size={10} /> Official
          </div>
        )}
      </div>

      {/* Thumbnails */}
      <div className="page-wrap page-pad">
        <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
          {photos.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setCurrent(i)}
              className="flex-shrink-0 w-[60px] h-[60px] overflow-hidden transition-all duration-150"
              style={{
                borderRadius: "var(--r-md)",
                outline: i === current ? "2.5px solid var(--c-accent)" : "2px solid transparent",
                outlineOffset: "1px",
                opacity: i === current ? 1 : 0.55,
              }}
            >
              <img src={p.url} alt={p.alt} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>

        {/* Gallery tabs */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[16px]" style={{ color: "var(--c-text)" }}>All photos</h3>
            <div className="flex gap-1 p-0.5 rounded-full" style={{ background: "var(--c-tint)" }}>
              {(["all", "official", "community"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className="px-3 py-1 rounded-full text-[11px] font-semibold transition-all"
                  style={{
                    background: tab === t ? "var(--c-surface)" : "transparent",
                    color: tab === t ? "var(--c-text)" : "var(--c-text-4)",
                    boxShadow: tab === t ? "var(--s-xs)" : "none",
                  }}
                >
                  {t === "all" ? `All (${photos.length})` : t === "official" ? `Official (${official.length})` : `Visitors (${community.length})`}
                </button>
              ))}
            </div>
          </div>

          {tab === "community" && community.length > 0 && (
            <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-xl text-[12px]" style={{ background: "var(--c-tint)", color: "var(--c-text-3)" }}>
              <Users size={13} />
              Photos submitted by visitors - may not reflect the current state of the place.
            </div>
          )}

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => setLightbox(photos.indexOf(p))}
                className="relative aspect-square overflow-hidden group"
                style={{ borderRadius: "var(--r-md)" }}
              >
                <img src={p.url} alt={p.alt} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                {p.isOfficial && (
                  <div className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full flex items-center justify-center" style={{ background: "rgba(255,255,255,0.80)" }}>
                    <Shield size={10} style={{ color: "var(--c-accent)" }} />
                  </div>
                )}
                {!p.isOfficial && p.authorName && (
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/50 to-transparent p-1.5">
                    <p className="text-white text-[9px] truncate">{p.authorName}</p>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.92)" }}
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center text-white transition-all hover:scale-110"
            style={{ background: "rgba(255,255,255,0.12)" }}
            onClick={() => setLightbox(null)}
            aria-label="Close"
          >
            <X size={18} />
          </button>
          <img
            src={photos[lightbox]?.url}
            alt={photos[lightbox]?.alt}
            className="max-w-full max-h-full object-contain"
            style={{ borderRadius: "var(--r-lg)" }}
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center text-white"
            style={{ background: "rgba(255,255,255,0.12)" }}
            onClick={(e) => { e.stopPropagation(); setLightbox((l) => (l! - 1 + photos.length) % photos.length); }}
            aria-label="Previous"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center text-white"
            style={{ background: "rgba(255,255,255,0.12)" }}
            onClick={(e) => { e.stopPropagation(); setLightbox((l) => (l! + 1) % photos.length); }}
            aria-label="Next"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
