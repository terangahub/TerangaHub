"use client";
import { useState } from "react";
import { Plus, X, Edit2, Trash2, ImageIcon, GripVertical } from "lucide-react";

type Item = { id: string; name: string; description: string; price: string; available: boolean };
type Category = { id: string; name: string; emoji: string; items: Item[] };

const INITIAL: Category[] = [
  { id: "c1", emoji: "🍳", name: "Brunch", items: [
    { id: "i1", name: "Assiette Brunch",   description: "Œufs, avocat, pain grillé, jus frais",        price: "6500", available: true  },
    { id: "i2", name: "Pancakes Bissap",   description: "Pancakes hibiscus, sirop de miel local",       price: "4500", available: true  },
  ]},
  { id: "c2", emoji: "🍽️", name: "Déjeuner", items: [
    { id: "i3", name: "Thiéboudienne",     description: "Riz au poisson, légumes de saison",            price: "4500", available: true  },
    { id: "i4", name: "Yassa Poulet",      description: "Poulet mariné aux oignons et citron",          price: "3800", available: false },
    { id: "i5", name: "Mafé Agneau",       description: "Ragout d'agneau à la sauce d'arachide",        price: "4200", available: true  },
  ]},
  { id: "c3", emoji: "🥗", name: "Entrées", items: [
    { id: "i6", name: "Salade Dakaroise",  description: "Avocat, mangue, crevettes grillées",           price: "2200", available: true  },
  ]},
  { id: "c4", emoji: "🥤", name: "Boissons", items: [
    { id: "i7", name: "Bissap frais",      description: "Jus d'hibiscus maison, pressé du jour",        price: "800",  available: true  },
    { id: "i8", name: "Gingembre citron",  description: "Boisson fraîche gingembre et citron vert",     price: "800",  available: true  },
  ]},
];

const EMOJIS = ["🍳","🍽️","🥗","🥤","🍰","🍖","🥩","🥘","🍜","🧆","🫕","🥂"];

const xof = (v: string) => {
  const n = parseFloat(v);
  return isNaN(n) ? "—" : new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(n);
};

function uid() { return Math.random().toString(36).slice(2, 9); }

/* ── Toggle switch component ──────────────────────────────── */
function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      title={on ? "Disponible" : "Indisponible"}
      style={{
        width: 44, height: 26, borderRadius: 999, flexShrink: 0,
        background: on ? "var(--c-accent)" : "var(--c-line-2)",
        border: "none", cursor: "pointer", position: "relative",
        transition: "background 0.22s ease",
        boxShadow: on ? "0 0 12px rgba(176,114,66,0.35)" : "none",
      }}
    >
      <div style={{
        position: "absolute", top: 3, left: on ? 21 : 3,
        width: 20, height: 20, borderRadius: "50%",
        background: "white",
        boxShadow: "0 1px 4px rgba(0,0,0,0.20)",
        transition: "left 0.22s cubic-bezier(0.34,1.56,0.64,1)",
      }} />
    </button>
  );
}

/* ── Item modal ───────────────────────────────────────────── */
function ItemModal({ item, onSave, onClose }: { item?: Partial<Item>; onSave: (i: Item) => void; onClose: () => void }) {
  const [name,  setName]  = useState(item?.name        ?? "");
  const [desc,  setDesc]  = useState(item?.description ?? "");
  const [price, setPrice] = useState(item?.price       ?? "");
  const [avail, setAvail] = useState(item?.available   ?? true);

  const inp = (extra?: React.CSSProperties): React.CSSProperties => ({
    width: "100%", padding: "11px 14px", borderRadius: 12,
    border: "1.5px solid var(--c-line)", background: "var(--c-tint)",
    fontSize: 14, color: "var(--c-text)", outline: "none", fontFamily: "inherit",
    ...extra,
  });

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 70, display: "flex", alignItems: "flex-end", justifyContent: "center", background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
    >
      <div
        className="anim-fade-up"
        onClick={(e) => e.stopPropagation()}
        style={{ width: "100%", maxWidth: 500, background: "var(--c-surface)", borderRadius: "24px 24px 0 0", padding: "0 0 2rem", boxShadow: "var(--s-xl)", overflow: "hidden" }}
      >
        {/* Handle */}
        <div style={{ display: "flex", justifyContent: "center", padding: "12px 0 0" }}>
          <div style={{ width: 36, height: 4, borderRadius: 999, background: "var(--c-line-2)" }} />
        </div>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px 0" }}>
          <h3 style={{ fontWeight: 800, fontSize: 18, color: "var(--c-text)", letterSpacing: "-0.02em" }}>
            {item?.id ? "Modifier le plat" : "Nouveau plat"}
          </h3>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--c-tint)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={15} style={{ color: "var(--c-text-3)" }} />
          </button>
        </div>

        <div style={{ padding: "20px 20px 0", display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Photo upload */}
          <div
            style={{
              height: 110, borderRadius: 16, border: "2px dashed var(--c-line-2)",
              background: "var(--c-tint)", display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", gap: 6, cursor: "pointer",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--c-accent)"; (e.currentTarget as HTMLElement).style.background = "var(--c-accent-faint)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--c-line-2)"; (e.currentTarget as HTMLElement).style.background = "var(--c-tint)"; }}
          >
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--c-surface)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ImageIcon size={16} style={{ color: "var(--c-accent)" }} />
            </div>
            <p style={{ fontSize: 12, color: "var(--c-text-4)", fontWeight: 600 }}>Ajouter une photo (optionnel)</p>
          </div>

          {/* Name */}
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
              Nom du plat *
            </label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Thiéboudienne royale"
              style={inp()} onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
          </div>

          {/* Description */}
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
              Description
            </label>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Ingrédients, accompagnements…" rows={2}
              style={{ ...inp(), resize: "none" }} onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
          </div>

          {/* Price + availability */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "end" }}>
            <div>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>
                Prix (FCFA) *
              </label>
              <div style={{ position: "relative" }}>
                <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="4 500"
                  style={{ ...inp(), paddingRight: 64 }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
                <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 11, fontWeight: 700, color: "var(--c-accent)" }}>FCFA</span>
              </div>
            </div>
            <div style={{ paddingBottom: 2 }}>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>
                Dispo
              </label>
              <Toggle on={avail} onChange={() => setAvail((v) => !v)} />
            </div>
          </div>

          {/* Submit */}
          <button
            onClick={() => { if (name && price) { onSave({ id: item?.id ?? uid(), name, description: desc, price, available: avail }); }}}
            style={{
              width: "100%", padding: "13px 0", borderRadius: 14,
              background: "linear-gradient(135deg, var(--c-accent) 0%, #C8622A 100%)",
              color: "white", fontSize: 15, fontWeight: 800,
              border: "none", cursor: "pointer",
              boxShadow: "0 6px 20px rgba(176,114,66,0.35)",
              letterSpacing: "-0.01em",
              transition: "opacity 0.15s ease",
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.opacity = "0.88")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.opacity = "1")}
          >
            {item?.id ? "Enregistrer" : "Ajouter le plat"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══ MAIN ══════════════════════════════════════════════════ */
export default function MenuPage() {
  const [cats, setCats]         = useState<Category[]>(INITIAL);
  const [activeId, setActiveId] = useState(INITIAL[0].id);
  const [modal, setModal]       = useState<{ item?: Partial<Item>; catId: string } | null>(null);
  const [newCat, setNewCat]     = useState({ name: "", emoji: "🍽️" });
  const [addingCat, setAddingCat] = useState(false);

  const active = cats.find((c) => c.id === activeId) ?? cats[0];

  function saveItem(catId: string, item: Item) {
    setCats((cs) => cs.map((c) => {
      if (c.id !== catId) return c;
      const exists = c.items.some((i) => i.id === item.id);
      return { ...c, items: exists ? c.items.map((i) => i.id === item.id ? item : i) : [...c.items, item] };
    }));
    setModal(null);
  }

  function toggleAvail(catId: string, itemId: string) {
    setCats((cs) => cs.map((c) =>
      c.id === catId ? { ...c, items: c.items.map((i) => i.id === itemId ? { ...i, available: !i.available } : i) } : c
    ));
  }

  function delItem(catId: string, itemId: string) {
    setCats((cs) => cs.map((c) => c.id === catId ? { ...c, items: c.items.filter((i) => i.id !== itemId) } : c));
  }

  function addCat() {
    if (!newCat.name.trim()) return;
    const cat: Category = { id: uid(), emoji: newCat.emoji, name: newCat.name.trim(), items: [] };
    setCats((c) => [...c, cat]);
    setActiveId(cat.id);
    setNewCat({ name: "", emoji: "🍽️" });
    setAddingCat(false);
  }

  const available   = active?.items.filter((i) => i.available)  ?? [];
  const unavailable = active?.items.filter((i) => !i.available) ?? [];

  return (
    <div style={{ minHeight: "100dvh", background: "var(--c-bg)" }}>

      {/* ── Header ─────────────────────────────────────── */}
      <div style={{
        background: "linear-gradient(120deg, #1C1410 0%, #2D1A0A 100%)",
        padding: "clamp(1.5rem,3vw,2.5rem) clamp(1.25rem,4vw,2.5rem) 3.5rem",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(245,166,35,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 860, margin: "0 auto", position: "relative" }}>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "rgba(255,255,255,0.40)", marginBottom: 8 }}>Menu</p>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <h1 style={{ fontWeight: 800, fontSize: "clamp(1.5rem,3vw,2.25rem)", color: "white", letterSpacing: "-0.025em", lineHeight: 1.1 }}>
              Gestion du menu
            </h1>
            <button
              onClick={() => setModal({ catId: active?.id ?? "" })}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "10px 20px", borderRadius: 999,
                background: "var(--c-accent)", color: "white",
                fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer",
                boxShadow: "0 4px 16px rgba(176,114,66,0.45)",
                transition: "opacity 0.15s ease",
              }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.opacity = "0.85")}
              onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.opacity = "1")}
            >
              <Plus size={15} /> Nouveau plat
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "0 clamp(1.25rem,4vw,2.5rem)", marginTop: -28 }}>

        {/* ── Category tabs ──────────────────────────────── */}
        <div
          className="anim-fade-up"
          style={{
            display: "flex", gap: 8, overflowX: "auto",
            msOverflowStyle: "none", scrollbarWidth: "none",
            marginBottom: 24, paddingBottom: 2,
          }}
        >
          {cats.map((cat) => {
            const isActive = cat.id === activeId;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveId(cat.id)}
                style={{
                  display: "flex", alignItems: "center", gap: 7,
                  flexShrink: 0, padding: "9px 16px", borderRadius: 12,
                  background: isActive ? "var(--c-surface)" : "transparent",
                  border: `1.5px solid ${isActive ? "var(--c-accent)" : "var(--c-line)"}`,
                  fontSize: 13, fontWeight: 700,
                  color: isActive ? "var(--c-text)" : "var(--c-text-3)",
                  cursor: "pointer",
                  boxShadow: isActive ? "var(--s-sm), 0 0 0 3px var(--c-accent-faint)" : "none",
                  transition: "all 0.18s ease",
                }}
              >
                <span style={{ fontSize: 15 }}>{cat.emoji}</span>
                {cat.name}
                <span style={{ fontSize: 10, fontWeight: 800, padding: "1px 6px", borderRadius: 999, background: isActive ? "var(--c-accent-faint)" : "var(--c-tint)", color: isActive ? "var(--c-accent)" : "var(--c-text-4)", marginLeft: 2 }}>
                  {cat.items.length}
                </span>
              </button>
            );
          })}

          {/* Add category */}
          {addingCat ? (
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
              {/* Emoji picker */}
              <select
                value={newCat.emoji}
                onChange={(e) => setNewCat((n) => ({ ...n, emoji: e.target.value }))}
                style={{ padding: "9px 8px", borderRadius: 10, border: "1.5px solid var(--c-line)", background: "var(--c-surface)", fontSize: 15, cursor: "pointer", outline: "none" }}
              >
                {EMOJIS.map((e) => <option key={e} value={e}>{e}</option>)}
              </select>
              <input
                autoFocus value={newCat.name}
                onChange={(e) => setNewCat((n) => ({ ...n, name: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && addCat()}
                placeholder="Nom de la catégorie"
                style={{ padding: "9px 12px", borderRadius: 10, border: "1.5px solid var(--c-accent)", background: "var(--c-surface)", fontSize: 13, color: "var(--c-text)", outline: "none", width: 160, fontFamily: "inherit" }}
              />
              <button onClick={addCat} style={{ padding: "9px 14px", borderRadius: 10, background: "var(--c-accent)", color: "white", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700 }}>
                Ok
              </button>
              <button onClick={() => setAddingCat(false)} style={{ width: 34, height: 34, borderRadius: 10, background: "var(--c-tint)", border: "1px solid var(--c-line)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <X size={13} style={{ color: "var(--c-text-3)" }} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAddingCat(true)}
              style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0, padding: "9px 14px", borderRadius: 12, border: "1.5px dashed var(--c-line-2)", background: "transparent", fontSize: 12, fontWeight: 700, color: "var(--c-text-4)", cursor: "pointer", transition: "all 0.15s ease" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--c-accent)"; (e.currentTarget as HTMLElement).style.color = "var(--c-accent)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--c-line-2)"; (e.currentTarget as HTMLElement).style.color = "var(--c-text-4)"; }}
            >
              <Plus size={13} /> Catégorie
            </button>
          )}
        </div>

        {/* ── Items ──────────────────────────────────────── */}
        {active && (
          <>
            {active.items.length === 0 ? (
              <div style={{ textAlign: "center", padding: "5rem 2rem", borderRadius: 20, border: "2px dashed var(--c-line-2)", background: "var(--c-tint)" }}>
                <span style={{ fontSize: 48, display: "block", marginBottom: 16 }}>{active.emoji}</span>
                <p style={{ fontWeight: 700, fontSize: 17, color: "var(--c-text)", marginBottom: 8 }}>Aucun plat dans « {active.name} »</p>
                <p style={{ fontSize: 13, color: "var(--c-text-4)", marginBottom: 24 }}>Ajoutez votre premier plat pour commencer</p>
                <button
                  onClick={() => setModal({ catId: active.id })}
                  style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 24px", borderRadius: 999, background: "var(--c-accent)", color: "white", fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer", boxShadow: "0 4px 16px rgba(176,114,66,0.30)" }}
                >
                  <Plus size={15} /> Ajouter un plat
                </button>
              </div>
            ) : (
              <>
                {/* Available items grid */}
                <div style={{ marginBottom: available.length > 0 ? 24 : 0 }}>
                  {available.length > 0 && (
                    <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.10em", color: "var(--c-text-4)", marginBottom: 12 }}>
                      Disponibles · {available.length}
                    </p>
                  )}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
                    {available.map((item, i) => (
                      <ItemCard key={item.id} item={item} index={i}
                        onEdit={() => setModal({ item, catId: active.id })}
                        onDelete={() => delItem(active.id, item.id)}
                        onToggle={() => toggleAvail(active.id, item.id)}
                      />
                    ))}

                    {/* Add card */}
                    <button
                      onClick={() => setModal({ catId: active.id })}
                      style={{
                        borderRadius: 18, border: "2px dashed var(--c-line-2)", background: "transparent",
                        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                        gap: 8, cursor: "pointer", minHeight: 160, transition: "all 0.15s ease",
                      }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--c-accent)"; (e.currentTarget as HTMLElement).style.background = "var(--c-accent-faint)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--c-line-2)"; (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                    >
                      <div style={{ width: 38, height: 38, borderRadius: 12, background: "var(--c-tint)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Plus size={18} style={{ color: "var(--c-accent)" }} />
                      </div>
                      <p style={{ fontSize: 12, fontWeight: 600, color: "var(--c-text-4)" }}>Ajouter un plat</p>
                    </button>
                  </div>
                </div>

                {/* Unavailable */}
                {unavailable.length > 0 && (
                  <div>
                    <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.10em", color: "var(--c-text-4)", marginBottom: 12 }}>
                      Indisponibles · {unavailable.length}
                    </p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
                      {unavailable.map((item, i) => (
                        <ItemCard key={item.id} item={item} index={i} dimmed
                          onEdit={() => setModal({ item, catId: active.id })}
                          onDelete={() => delItem(active.id, item.id)}
                          onToggle={() => toggleAvail(active.id, item.id)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      <div style={{ height: "4rem" }} />

      {modal && (
        <ItemModal
          item={modal.item}
          onSave={(item) => saveItem(modal.catId, item)}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}

/* ── Item card ────────────────────────────────────────────── */
function ItemCard({ item, index, dimmed = false, onEdit, onDelete, onToggle }: {
  item: Item; index: number; dimmed?: boolean;
  onEdit: () => void; onDelete: () => void; onToggle: () => void;
}) {
  return (
    <div
      className="anim-fade-up"
      style={{
        animationDelay: `${index * 0.05}s`,
        borderRadius: 18,
        background: "var(--c-surface)",
        border: `1.5px solid ${dimmed ? "var(--c-line)" : "var(--c-line)"}`,
        boxShadow: "var(--s-xs)",
        overflow: "hidden",
        opacity: dimmed ? 0.60 : 1,
        transition: "all 0.2s ease",
        display: "flex",
        flexDirection: "column",
      }}
      onMouseEnter={(e) => !dimmed && ((e.currentTarget as HTMLElement).style.boxShadow = "var(--s-md)")}
      onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.boxShadow = "var(--s-xs)")}
    >
      {/* Image area */}
      <div style={{ height: 120, background: "linear-gradient(135deg, var(--c-tint) 0%, var(--c-tint-2) 100%)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <ImageIcon size={28} style={{ color: "var(--c-text-4)", opacity: 0.5 }} />
        {/* Unavailable ribbon */}
        {dimmed && (
          <div style={{ position: "absolute", top: 10, right: 10, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)", padding: "3px 9px", borderRadius: 999, fontSize: 10, fontWeight: 700, color: "white" }}>
            Indisponible
          </div>
        )}
        {/* Toggle */}
        <div style={{ position: "absolute", top: 10, left: 10 }}>
          <Toggle on={item.available} onChange={onToggle} />
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: "14px 14px 10px", flex: 1, display: "flex", flexDirection: "column" }}>
        <p style={{ fontWeight: 700, fontSize: 14, color: "var(--c-text)", marginBottom: 4, lineHeight: 1.3 }}>{item.name}</p>
        {item.description && (
          <p style={{ fontSize: 12, color: "var(--c-text-4)", lineHeight: 1.5, flex: 1, marginBottom: 10, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as any }}>
            {item.description}
          </p>
        )}

        {/* Bottom row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 10, borderTop: "1px solid var(--c-line)" }}>
          <span style={{ fontWeight: 800, fontSize: 16, color: "var(--c-accent)" }}>{xof(item.price)}</span>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              onClick={onEdit}
              style={{ width: 30, height: 30, borderRadius: 9, background: "var(--c-tint)", border: "1px solid var(--c-line)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <Edit2 size={12} style={{ color: "var(--c-text-3)" }} />
            </button>
            <button
              onClick={onDelete}
              style={{ width: 30, height: 30, borderRadius: 9, background: "#FEE2E2", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <Trash2 size={12} style={{ color: "#E05C4A" }} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
