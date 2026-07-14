"use client";
import { useState } from "react";
import { Plus, X, Edit2, Trash2, ImageIcon, Star } from "lucide-react";

type Item = { id: string; name: string; description: string; price: string; available: boolean; special?: boolean };
type Category = { id: string; name: string; emoji: string; items: Item[] };

const INITIAL: Category[] = [
  { id: "c1", emoji: "🍳", name: "Brunch", items: [
    { id: "i1", name: "Assiette Brunch",   description: "Œufs, avocat, pain grillé, jus frais",        price: "6500", available: true  },
    { id: "i2", name: "Pancakes Bissap",   description: "Pancakes hibiscus, sirop de miel local",       price: "4500", available: true  },
  ]},
  { id: "c2", emoji: "🍽️", name: "Déjeuner", items: [
    { id: "i3", name: "Thiéboudienne",     description: "Riz au poisson, légumes de saison",            price: "4500", available: true, special: true },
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

const EMOJIS = ["🍳","🍽️","🥗","🥤","🍰","🍖","🥩","🥘","🍜","🧆","🫕","🥂","🐟","🍕","🍔","☕"];

const xof = (v: string) => {
  const n = parseFloat(v);
  return isNaN(n) ? "—" : new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(n);
};

function uid() { return Math.random().toString(36).slice(2, 9); }

/* ── Toggle switch ────────────────────────────────────────── */
function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      title={on ? "Disponible — cliquer pour désactiver" : "Indisponible — cliquer pour activer"}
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

/* ── Item modal (centered) ────────────────────────────────── */
function ItemModal({ item, categories, initialCatId, onSave, onClose }: {
  item?: Partial<Item>;
  categories: { id: string; name: string; emoji: string }[];
  initialCatId: string;
  onSave: (i: Item, catId: string) => void;
  onClose: () => void;
}) {
  const [name,  setName]  = useState(item?.name        ?? "");
  const [desc,  setDesc]  = useState(item?.description ?? "");
  const [price, setPrice] = useState(item?.price       ?? "");
  const [avail, setAvail] = useState(item?.available   ?? true);
  const [special, setSpecial] = useState(item?.special ?? false);
  const [catId, setCatId] = useState(initialCatId);

  const inp = (extra?: React.CSSProperties): React.CSSProperties => ({
    width: "100%", padding: "11px 14px", borderRadius: 12,
    border: "1.5px solid var(--c-line)", background: "var(--c-tint)",
    fontSize: 14, color: "var(--c-text)", outline: "none", fontFamily: "inherit",
    ...extra,
  });

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 70, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)", padding: "1.25rem" }}
      onClick={onClose}
    >
      <div
        className="anim-scale-in"
        onClick={(e) => e.stopPropagation()}
        style={{ width: "100%", maxWidth: 500, maxHeight: "90dvh", overflowY: "auto", background: "var(--c-surface)", borderRadius: 24, boxShadow: "var(--s-xl)" }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 20px 0" }}>
          <h3 style={{ fontWeight: 800, fontSize: 18, color: "var(--c-text)", letterSpacing: "-0.02em" }}>
            {item?.id ? "Modifier le plat" : "Nouveau plat"}
          </h3>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--c-tint)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={15} style={{ color: "var(--c-text-3)" }} />
          </button>
        </div>

        <div style={{ padding: "18px 20px 22px", display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Photo upload */}
          <div
            style={{ height: 110, borderRadius: 16, border: "2px dashed var(--c-line-2)", background: "var(--c-tint)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, cursor: "pointer", transition: "all 0.15s ease" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--c-accent)"; (e.currentTarget as HTMLElement).style.background = "var(--c-accent-faint)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "var(--c-line-2)"; (e.currentTarget as HTMLElement).style.background = "var(--c-tint)"; }}
          >
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--c-surface)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ImageIcon size={16} style={{ color: "var(--c-accent)" }} />
            </div>
            <p style={{ fontSize: 12, color: "var(--c-text-4)", fontWeight: 600 }}>Ajouter une photo (optionnel)</p>
          </div>

          {/* Category */}
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Catégorie *</label>
            <select
              value={catId}
              onChange={(e) => setCatId(e.target.value)}
              style={{ ...inp(), cursor: "pointer", appearance: "none", backgroundImage: "none" }}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.emoji}  {c.name}</option>
              ))}
            </select>
          </div>

          {/* Name */}
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Nom du plat *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Thiéboudienne royale"
              style={inp()} onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
          </div>

          {/* Description */}
          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Description</label>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Ingrédients, accompagnements…" rows={2}
              style={{ ...inp(), resize: "none" }} onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
          </div>

          {/* Price + availability */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "end" }}>
            <div>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Prix (FCFA) *</label>
              <div style={{ position: "relative" }}>
                <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="4 500"
                  style={{ ...inp(), paddingRight: 64 }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
                <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 11, fontWeight: 700, color: "var(--c-accent)" }}>FCFA</span>
              </div>
            </div>
            <div style={{ paddingBottom: 2 }}>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>Dispo</label>
              <Toggle on={avail} onChange={() => setAvail((v) => !v)} />
            </div>
          </div>

          {/* Spécialité du jour */}
          <div
            role="switch"
            aria-checked={special}
            tabIndex={0}
            onClick={() => setSpecial((v) => !v)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSpecial((v) => !v); } }}
            style={{
              display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 13, cursor: "pointer", textAlign: "left",
              border: `1.5px solid ${special ? "var(--c-accent)" : "var(--c-line)"}`,
              background: special ? "var(--c-accent-faint)" : "var(--c-tint)",
              transition: "all 0.15s ease",
            }}
          >
            <div style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: special ? "var(--c-accent)" : "var(--c-surface)", border: special ? "none" : "1px solid var(--c-line)" }}>
              <Star size={16} fill={special ? "white" : "none"} style={{ color: special ? "white" : "var(--c-text-4)" }} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 13.5, fontWeight: 700, color: special ? "var(--c-accent)" : "var(--c-text-2)" }}>Spécialité du jour</p>
              <p style={{ fontSize: 11.5, color: "var(--c-text-4)", marginTop: 1 }}>Mise en avant sur votre carte</p>
            </div>
            {/* Visual switch (non-interactive — the row handles the click) */}
            <div style={{ width: 44, height: 26, borderRadius: 999, flexShrink: 0, background: special ? "var(--c-accent)" : "var(--c-line-2)", position: "relative", transition: "background 0.22s ease", boxShadow: special ? "0 0 12px rgba(176,114,66,0.35)" : "none" }}>
              <div style={{ position: "absolute", top: 3, left: special ? 21 : 3, width: 20, height: 20, borderRadius: "50%", background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.20)", transition: "left 0.22s cubic-bezier(0.34,1.56,0.64,1)" }} />
            </div>
          </div>

          <button
            onClick={() => { if (name && price && catId) { onSave({ id: item?.id ?? uid(), name, description: desc, price, available: avail, special }, catId); }}}
            style={{ width: "100%", padding: "13px 0", borderRadius: 14, background: "linear-gradient(135deg, var(--c-accent) 0%, #C8622A 100%)", color: "white", fontSize: 15, fontWeight: 800, border: "none", cursor: "pointer", boxShadow: "0 6px 20px rgba(176,114,66,0.35)", letterSpacing: "-0.01em" }}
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
  const [cats, setCats]           = useState<Category[]>(INITIAL);
  const [activeId, setActiveId]   = useState(INITIAL[0].id);
  const [modal, setModal]         = useState<{ item?: Partial<Item>; catId: string } | null>(null);
  const [newCat, setNewCat]       = useState({ name: "", emoji: "🍽️" });
  const [addingCat, setAddingCat] = useState(false);

  const active = cats.find((c) => c.id === activeId) ?? cats[0];
  const totalDishes = cats.reduce((n, c) => n + c.items.length, 0);

  function saveItem(targetCatId: string, item: Item) {
    setCats((cs) => {
      // Remove this item from any category it may currently live in…
      const cleaned = cs.map((c) => ({ ...c, items: c.items.filter((i) => i.id !== item.id) }));
      // …then place it in the chosen category (handles create, edit and move)
      return cleaned.map((c) => c.id === targetCatId ? { ...c, items: [...c.items, item] } : c);
    });
    setActiveId(targetCatId);
    setModal(null);
  }
  function toggleAvail(catId: string, itemId: string) {
    setCats((cs) => cs.map((c) => c.id === catId ? { ...c, items: c.items.map((i) => i.id === itemId ? { ...i, available: !i.available } : i) } : c));
  }
  function toggleSpecial(catId: string, itemId: string) {
    setCats((cs) => cs.map((c) => c.id === catId ? { ...c, items: c.items.map((i) => i.id === itemId ? { ...i, special: !i.special } : i) } : c));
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
  function delCat(id: string) {
    setCats((cs) => {
      const next = cs.filter((c) => c.id !== id);
      if (activeId === id) setActiveId(next[0]?.id ?? "");
      return next;
    });
  }

  return (
    <div style={{ minHeight: "100dvh", background: "var(--c-bg)" }}>

      {/* ── Header ─────────────────────────────────────── */}
      <div style={{ background: "linear-gradient(120deg, #1C1410 0%, #2D1A0A 100%)", padding: "clamp(1.5rem,3vw,2.5rem) clamp(1.25rem,4vw,2.5rem) 3.25rem", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(245,166,35,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 980, margin: "0 auto", position: "relative" }}>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "rgba(255,255,255,0.40)", marginBottom: 8 }}>Menu & Plats</p>
          <h1 style={{ fontWeight: 800, fontSize: "clamp(1.5rem,3vw,2.25rem)", color: "white", letterSpacing: "-0.025em", lineHeight: 1.1 }}>Gestion du menu</h1>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.45)", marginTop: 6 }}>{cats.length} catégories · {totalDishes} plats</p>
        </div>
      </div>

      <div style={{ maxWidth: 980, margin: "0 auto", padding: "0 clamp(1.25rem,4vw,2.5rem)", marginTop: -24 }}>

        {/* Tip */}
        <div className="anim-fade-up" style={{ display: "flex", gap: 10, padding: "12px 16px", borderRadius: 14, background: "var(--c-surface)", border: "1px solid var(--c-line)", boxShadow: "var(--s-sm)", marginBottom: 20 }}>
          <span style={{ fontSize: 15 }}>💡</span>
          <p style={{ fontSize: 13, color: "var(--c-text-2)", lineHeight: 1.5 }}>
            <strong>Astuce :</strong> si un plat est épuisé, utilisez le bouton <strong>ON/OFF</strong> — il s'affiche « Indisponible » côté client mais reste dans votre carte.
          </p>
        </div>

        {/* ── Two columns ────────────────────────────────── */}
        <div className="menu-cols anim-fade-up">

          {/* Left: CATEGORIES */}
          <aside className="menu-side">
            <div style={{ background: "var(--c-surface)", borderRadius: 18, border: "1px solid var(--c-line)", boxShadow: "var(--s-xs)", padding: 10 }}>
              <p className="menu-cat-header" style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--c-text-4)", padding: "8px 10px 10px" }}>Catégories</p>

              <div className="menu-catlist">
                {cats.map((cat) => {
                  const on = cat.id === activeId;
                  return (
                    <div key={cat.id} style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                      <button
                        onClick={() => setActiveId(cat.id)}
                        style={{
                          flex: 1, display: "flex", alignItems: "center", gap: 10,
                          padding: "10px 12px", borderRadius: 12, cursor: "pointer", textAlign: "left",
                          border: `1px solid ${on ? "var(--c-accent-subtle)" : "transparent"}`,
                          background: on ? "var(--c-accent-faint)" : "transparent",
                          transition: "all 0.15s ease", whiteSpace: "nowrap",
                        }}
                      >
                        <span style={{ fontSize: 16 }}>{cat.emoji}</span>
                        <span style={{ flex: 1, fontSize: 13.5, fontWeight: on ? 800 : 600, color: on ? "var(--c-accent)" : "var(--c-text-2)" }}>{cat.name}</span>
                        <span className="menu-catcount" style={{ fontSize: 11, fontWeight: 700, padding: "1px 7px", borderRadius: 999, background: on ? "var(--c-accent)" : "var(--c-tint)", color: on ? "white" : "var(--c-text-4)" }}>{cat.items.length}</span>
                      </button>
                      {on && cats.length > 1 && (
                        <button onClick={() => delCat(cat.id)} title="Supprimer la catégorie" style={{ width: 30, height: 30, borderRadius: 9, flexShrink: 0, background: "#FEE2E2", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <Trash2 size={12} style={{ color: "#E05C4A" }} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add category */}
              <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid var(--c-line)" }}>
                {addingCat ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 4 }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <select value={newCat.emoji} onChange={(e) => setNewCat((n) => ({ ...n, emoji: e.target.value }))}
                        style={{ padding: "9px 6px", borderRadius: 10, border: "1.5px solid var(--c-line)", background: "var(--c-surface)", fontSize: 16, cursor: "pointer", outline: "none" }}>
                        {EMOJIS.map((e) => <option key={e} value={e}>{e}</option>)}
                      </select>
                      <input autoFocus value={newCat.name} onChange={(e) => setNewCat((n) => ({ ...n, name: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && addCat()}
                        placeholder="Nom de la catégorie"
                        style={{ flex: 1, minWidth: 0, padding: "9px 12px", borderRadius: 10, border: "1.5px solid var(--c-accent)", background: "var(--c-surface)", fontSize: 13, color: "var(--c-text)", outline: "none", fontFamily: "inherit" }} />
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button onClick={addCat} style={{ flex: 1, padding: "9px 0", borderRadius: 10, background: "var(--c-accent)", color: "white", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700 }}>Ajouter</button>
                      <button onClick={() => { setAddingCat(false); setNewCat({ name: "", emoji: "🍽️" }); }} style={{ padding: "9px 12px", borderRadius: 10, background: "var(--c-tint)", border: "1px solid var(--c-line)", cursor: "pointer", display: "flex", alignItems: "center" }}>
                        <X size={13} style={{ color: "var(--c-text-3)" }} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setAddingCat(true)}
                    style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "10px 12px", borderRadius: 12, border: "1.5px dashed var(--c-line-2)", background: "transparent", fontSize: 13, fontWeight: 700, color: "var(--c-accent)", cursor: "pointer", transition: "all 0.15s ease" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--c-accent-faint)"; (e.currentTarget as HTMLElement).style.borderColor = "var(--c-accent)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.borderColor = "var(--c-line-2)"; }}
                  >
                    <Plus size={14} /> Ajouter une catégorie
                  </button>
                )}
              </div>
            </div>
          </aside>

          {/* Right: DISHES */}
          <div>
            {active ? (
              <>
                {/* Category header + add dish */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 22 }}>{active.emoji}</span>
                    <h2 style={{ fontWeight: 800, fontSize: "clamp(1.2rem,3vw,1.5rem)", color: "var(--c-text)", letterSpacing: "-0.02em" }}>{active.name}</h2>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: "var(--c-tint)", color: "var(--c-text-4)" }}>{active.items.length}</span>
                  </div>
                  <button
                    onClick={() => setModal({ catId: active.id })}
                    style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 18px", borderRadius: 999, background: "var(--c-accent)", color: "white", fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer", boxShadow: "0 4px 14px rgba(176,114,66,0.30)" }}
                  >
                    <Plus size={15} /> Ajouter un plat
                  </button>
                </div>

                {/* Dishes */}
                {active.items.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "4rem 2rem", borderRadius: 20, border: "2px dashed var(--c-line-2)", background: "var(--c-tint)" }}>
                    <span style={{ fontSize: 44, display: "block", marginBottom: 14 }}>{active.emoji}</span>
                    <p style={{ fontWeight: 700, fontSize: 16, color: "var(--c-text)", marginBottom: 8 }}>Aucun plat dans « {active.name} »</p>
                    <p style={{ fontSize: 13, color: "var(--c-text-4)", marginBottom: 22 }}>Ajoutez votre premier plat pour commencer</p>
                    <button onClick={() => setModal({ catId: active.id })} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 22px", borderRadius: 999, background: "var(--c-accent)", color: "white", fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer" }}>
                      <Plus size={15} /> Ajouter un plat
                    </button>
                  </div>
                ) : (
                  <div style={{ background: "var(--c-surface)", borderRadius: 18, border: "1px solid var(--c-line)", boxShadow: "var(--s-xs)", overflow: "hidden" }}>
                    {active.items.map((item, i) => (
                      <DishRow
                        key={item.id} item={item} first={i === 0}
                        onEdit={() => setModal({ item, catId: active.id })}
                        onDelete={() => delItem(active.id, item.id)}
                        onToggle={() => toggleAvail(active.id, item.id)}
                        onToggleSpecial={() => toggleSpecial(active.id, item.id)}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "5rem 2rem", borderRadius: 20, border: "2px dashed var(--c-line-2)", background: "var(--c-tint)" }}>
                <p style={{ fontSize: 44, marginBottom: 14 }}>📋</p>
                <p style={{ fontWeight: 700, fontSize: 16, color: "var(--c-text)", marginBottom: 8 }}>Aucune catégorie</p>
                <p style={{ fontSize: 13, color: "var(--c-text-4)" }}>Ajoutez une catégorie à gauche pour commencer</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ height: "4rem" }} />

      {modal && (
        <ItemModal
          item={modal.item}
          categories={cats}
          initialCatId={modal.catId || cats[0]?.id || ""}
          onSave={(item, catId) => saveItem(catId, item)}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}

/* ── Dish row (admin) ─────────────────────────────────────── */
function DishRow({ item, first, onEdit, onDelete, onToggle, onToggleSpecial }: {
  item: Item; first: boolean;
  onEdit: () => void; onDelete: () => void; onToggle: () => void; onToggleSpecial: () => void;
}) {
  const unavailable = !item.available;
  return (
    <div
      style={{
        display: "flex", alignItems: "center", gap: 14,
        padding: "14px 16px",
        borderTop: first ? "none" : "1px solid var(--c-line)",
        opacity: unavailable ? 0.6 : 1,
      }}
    >
      {/* Thumbnail */}
      <div style={{ width: 60, height: 60, borderRadius: 14, flexShrink: 0, background: "linear-gradient(135deg, var(--c-tint) 0%, var(--c-tint-2) 100%)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <ImageIcon size={20} style={{ color: "var(--c-text-4)", opacity: 0.6 }} />
        {item.special && (
          <div style={{ position: "absolute", top: -6, left: -6, width: 22, height: 22, borderRadius: "50%", background: "var(--c-accent)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(176,114,66,0.5)" }}>
            <Star size={11} fill="white" style={{ color: "white" }} />
          </div>
        )}
      </div>

      {/* Name + description */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
          <span style={{ fontWeight: 700, fontSize: 14.5, color: "var(--c-text)", letterSpacing: "-0.01em" }}>{item.name}</span>
          {item.special && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 9.5, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", padding: "2px 7px", borderRadius: 4, background: "var(--c-accent-faint)", color: "var(--c-accent)" }}>
              <Star size={9} fill="var(--c-accent)" style={{ color: "var(--c-accent)" }} /> Plat du jour
            </span>
          )}
          {unavailable && (
            <span style={{ fontSize: 9.5, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", padding: "2px 7px", borderRadius: 4, background: "var(--c-red-bg)", color: "var(--c-red)" }}>Indisponible</span>
          )}
        </div>
        {item.description && (
          <p style={{ fontSize: 12.5, color: "var(--c-text-4)", lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 1, WebkitBoxOrient: "vertical" as const }}>{item.description}</p>
        )}
        <p style={{ fontWeight: 800, fontSize: 14, color: unavailable ? "var(--c-text-4)" : "var(--c-accent)", marginTop: 4, textDecoration: unavailable ? "line-through" : "none" }}>{xof(item.price)}</p>
      </div>

      {/* Admin controls */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        <button onClick={onToggleSpecial} title={item.special ? "Retirer des plats du jour" : "Marquer plat du jour"} style={{ width: 34, height: 34, borderRadius: 10, background: item.special ? "var(--c-accent-faint)" : "var(--c-tint)", border: `1px solid ${item.special ? "var(--c-accent-subtle)" : "var(--c-line)"}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Star size={13} fill={item.special ? "var(--c-accent)" : "none"} style={{ color: item.special ? "var(--c-accent)" : "var(--c-text-4)" }} />
        </button>
        <Toggle on={item.available} onChange={onToggle} />
        <button onClick={onEdit} title="Modifier" style={{ width: 34, height: 34, borderRadius: 10, background: "var(--c-tint)", border: "1px solid var(--c-line)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Edit2 size={13} style={{ color: "var(--c-text-3)" }} />
        </button>
        <button onClick={onDelete} title="Supprimer" style={{ width: 34, height: 34, borderRadius: 10, background: "#FEE2E2", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Trash2 size={13} style={{ color: "#E05C4A" }} />
        </button>
      </div>
    </div>
  );
}
