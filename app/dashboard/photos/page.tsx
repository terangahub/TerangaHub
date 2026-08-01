"use client";
import { useState } from "react";
import { Upload, Trash2, Star, ImageIcon, Plus, Home, UtensilsCrossed } from "lucide-react";

type Photo = { id: string; url: string; label: string; type: "restaurant" | "dish"; isCover: boolean };

const INITIAL: Photo[] = [
  { id: "p1", url: "https://picsum.photos/seed/rest1a/500/400", label: "Salle principale",   type: "restaurant", isCover: true  },
  { id: "p2", url: "https://picsum.photos/seed/rest1b/500/400", label: "Terrasse extérieure", type: "restaurant", isCover: false },
  { id: "p3", url: "https://picsum.photos/seed/rest1c/500/400", label: "Le bar",              type: "restaurant", isCover: false },
  { id: "p4", url: "https://picsum.photos/seed/dish1a/500/400", label: "Thiéboudienne",       type: "dish",       isCover: true  },
  { id: "p5", url: "https://picsum.photos/seed/dish1b/500/400", label: "Yassa Poulet",        type: "dish",       isCover: false },
];

function uid() { return Math.random().toString(36).slice(2, 9); }

export default function PhotosPage() {
  const [photos, setPhotos] = useState<Photo[]>(INITIAL);
  const [tab, setTab]       = useState<"restaurant" | "dish">("restaurant");
  const [dragging, setDragging] = useState(false);

  const visible = photos.filter((p) => p.type === tab);

  function addPhoto() {
    setPhotos((ps) => [...ps, { id: uid(), url: `https://picsum.photos/seed/${uid()}/500/400`, label: "", type: tab, isCover: false }]);
  }
  function setCover(id: string) {
    setPhotos((ps) => ps.map((p) => p.type === tab ? { ...p, isCover: p.id === id } : p));
  }
  function del(id: string) { setPhotos((ps) => ps.filter((p) => p.id !== id)); }

  return (
    <div style={{ minHeight: "100dvh", background: "var(--c-bg)" }}>

      {/* ── Header banner ──────────────────────────────── */}
      <div style={{
        background: "linear-gradient(120deg, #1C1410 0%, #2D1A0A 100%)",
        padding: "clamp(1.5rem,3vw,2.5rem) clamp(1.25rem,4vw,2.5rem) 3.5rem",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: -40, right: -30, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(56,239,125,0.13) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 860, margin: "0 auto", position: "relative" }}>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "rgba(255,255,255,0.40)", marginBottom: 8 }}>Photos</p>
          <h1 style={{ fontWeight: 800, fontSize: "clamp(1.5rem,3vw,2.25rem)", color: "white", letterSpacing: "-0.025em", lineHeight: 1.1 }}>
            Galerie photos
          </h1>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.45)", marginTop: 6 }}>
            Des photos de qualité augmentent les visites de +40%
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "0 clamp(1.25rem,4vw,2.5rem)", marginTop: -24 }}>

        {/* Tabs */}
        <div className="anim-fade-up" style={{ display: "inline-flex", gap: 6, padding: 5, borderRadius: 16, background: "var(--c-surface)", border: "1px solid var(--c-line)", boxShadow: "var(--s-sm)", marginBottom: 24 }}>
          {([
            { key: "restaurant", label: "Restaurant", Icon: Home },
            { key: "dish",       label: "Plats",      Icon: UtensilsCrossed },
          ] as const).map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "9px 20px", borderRadius: 12, fontSize: 13, fontWeight: 700,
                background: tab === key ? "var(--c-accent)" : "transparent",
                border: "none", cursor: "pointer",
                color: tab === key ? "white" : "var(--c-text-4)",
                boxShadow: tab === key ? "0 2px 8px rgba(176,114,66,0.30)" : "none",
                transition: "all 0.18s ease",
              }}
            >
              <Icon size={14} /> {label}
              <span style={{ fontSize: 10, fontWeight: 800, padding: "1px 6px", borderRadius: 999, background: tab === key ? "rgba(255,255,255,0.25)" : "var(--c-tint)", color: tab === key ? "white" : "var(--c-text-4)" }}>
                {photos.filter((p) => p.type === key).length}
              </span>
            </button>
          ))}
        </div>

        {/* Upload zone */}
        <div
          className="anim-fade-up"
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); addPhoto(); }}
          onClick={addPhoto}
          style={{
            border: `2px dashed ${dragging ? "var(--c-accent)" : "var(--c-line-2)"}`,
            borderRadius: 20, padding: "2.5rem 2rem", textAlign: "center",
            background: dragging ? "var(--c-accent-faint)" : "var(--c-surface)",
            marginBottom: 24, cursor: "pointer", transition: "all 0.2s ease",
            boxShadow: "var(--s-xs)",
          }}
        >
          <div style={{
            width: 56, height: 56, borderRadius: 16, margin: "0 auto 14px",
            background: dragging ? "var(--c-accent)" : "linear-gradient(135deg, var(--c-accent-faint) 0%, var(--c-tint) 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.2s ease",
          }}>
            <Upload size={22} style={{ color: dragging ? "white" : "var(--c-accent)" }} />
          </div>
          <p style={{ fontWeight: 700, fontSize: 15, color: "var(--c-text)", marginBottom: 4 }}>
            {dragging ? "Déposez ici !" : "Glissez vos photos ici"}
          </p>
          <p style={{ fontSize: 13, color: "var(--c-text-4)" }}>
            ou <span style={{ color: "var(--c-accent)", fontWeight: 700 }}>cliquez pour parcourir</span>
          </p>
          <p style={{ fontSize: 11, color: "var(--c-text-4)", marginTop: 8 }}>JPG, PNG · Max 10 Mo · 800×600 px min recommandé</p>
        </div>

        {/* Grid */}
        {visible.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem" }}>
            <ImageIcon size={40} style={{ color: "var(--c-text-4)", margin: "0 auto 12px", display: "block" }} />
            <p style={{ fontSize: 14, color: "var(--c-text-3)", fontWeight: 600 }}>Aucune photo pour l'instant</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16, paddingBottom: "4rem" }}>
            {visible.map((p, i) => (
              <div
                key={p.id}
                className="anim-fade-up"
                style={{
                  animationDelay: `${i * 0.05}s`,
                  borderRadius: 18, overflow: "hidden",
                  background: "var(--c-surface)",
                  border: `2px solid ${p.isCover ? "var(--c-accent)" : "var(--c-line)"}`,
                  boxShadow: p.isCover ? "0 0 0 4px var(--c-accent-faint), var(--s-sm)" : "var(--s-xs)",
                  transition: "all 0.2s ease",
                  position: "relative",
                }}
              >
                {p.isCover && (
                  <div style={{ position: "absolute", top: 10, left: 10, zIndex: 2, display: "flex", alignItems: "center", gap: 4, background: "var(--c-accent)", padding: "4px 10px", borderRadius: 999, fontSize: 10, fontWeight: 800, color: "white", boxShadow: "0 2px 8px rgba(176,114,66,0.40)" }}>
                    <Star size={9} fill="white" style={{ color: "white" }} /> Principale
                  </div>
                )}
                <div style={{ position: "relative", aspectRatio: "4/3", background: "var(--c-tint)" }}>
                  <img src={p.url} alt={p.label} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <div style={{ padding: "12px 12px 10px" }}>
                  <input
                    value={p.label}
                    onChange={(e) => setPhotos((ps) => ps.map((ph) => ph.id === p.id ? { ...ph, label: e.target.value } : ph))}
                    placeholder="Ajouter un titre…"
                    style={{ width: "100%", background: "none", border: "none", outline: "none", fontSize: 13, fontWeight: 600, color: "var(--c-text)", fontFamily: "inherit", marginBottom: 10 }}
                  />
                  <div style={{ display: "flex", gap: 6 }}>
                    {!p.isCover && (
                      <button onClick={() => setCover(p.id)} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, padding: "8px 0", borderRadius: 10, border: "1px solid var(--c-line)", background: "var(--c-tint)", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", cursor: "pointer" }}>
                        <Star size={11} /> Définir principale
                      </button>
                    )}
                    <button onClick={() => del(p.id)} style={{ width: 34, height: 34, borderRadius: 10, background: "#FEE2E2", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Trash2 size={13} style={{ color: "#E05C4A" }} />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Add card */}
            <button
              onClick={addPhoto}
              style={{
                borderRadius: 18, border: "2px dashed var(--c-line-2)", background: "transparent",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                gap: 8, cursor: "pointer", minHeight: 200, transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--c-accent)"; (e.currentTarget as HTMLElement).style.background = "var(--c-accent-faint)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--c-line-2)"; (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "var(--c-tint)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Plus size={18} style={{ color: "var(--c-accent)" }} />
              </div>
              <p style={{ fontSize: 12, fontWeight: 600, color: "var(--c-text-4)" }}>Ajouter</p>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
