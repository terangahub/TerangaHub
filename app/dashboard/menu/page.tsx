"use client";
import { useEffect, useState } from "react";
import {
  Plus, X, Edit2, Trash2, ImageIcon, Star, ChevronUp, ChevronDown,
  UtensilsCrossed, Coffee, Salad, CupSoda, CakeSlice, Drumstick, Beef,
  Soup, Fish, Pizza, Sandwich, Wine, ClipboardList, Lightbulb,
  type LucideIcon,
} from "lucide-react";
import { useRestaurant } from "@/lib/restaurant-context";
import {
  fetchMenu, addCategory, deleteCategory, addItem, updateItem, deleteItem,
  reorderItems, reorderCategories,
  type MenuCat, type MenuDish,
} from "@/lib/menu";

const CAT_ICONS: { key: string; Icon: LucideIcon }[] = [
  { key: "utensils", Icon: UtensilsCrossed },
  { key: "coffee",   Icon: Coffee },
  { key: "salad",    Icon: Salad },
  { key: "drink",    Icon: CupSoda },
  { key: "cake",     Icon: CakeSlice },
  { key: "drumstick",Icon: Drumstick },
  { key: "beef",     Icon: Beef },
  { key: "soup",     Icon: Soup },
  { key: "fish",     Icon: Fish },
  { key: "pizza",    Icon: Pizza },
  { key: "sandwich", Icon: Sandwich },
  { key: "wine",     Icon: Wine },
];
const DEFAULT_CAT_ICON = "utensils";
function iconFor(key: string): LucideIcon {
  return CAT_ICONS.find((c) => c.key === key)?.Icon ?? UtensilsCrossed;
}

const xof = (v: number) =>
  isNaN(v) ? "-" : new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(v);

/* ── Toggle switch ────────────────────────────────────────── */
function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange} title={on ? "Disponible" : "Indisponible"}
      style={{ width: 44, height: 26, borderRadius: 999, flexShrink: 0, background: on ? "var(--c-accent)" : "var(--c-line-2)", border: "none", cursor: "pointer", position: "relative", transition: "background 0.22s ease", boxShadow: on ? "0 0 12px rgba(176,114,66,0.35)" : "none" }}>
      <div style={{ position: "absolute", top: 3, left: on ? 21 : 3, width: 20, height: 20, borderRadius: "50%", background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.20)", transition: "left 0.22s cubic-bezier(0.34,1.56,0.64,1)" }} />
    </button>
  );
}

/* ── Item modal (centered) ────────────────────────────────── */
interface ItemDraft { id?: string; name: string; description: string; price: number; available: boolean; special: boolean; }
function ItemModal({ item, categories, initialCatId, onSave, onClose, busy }: {
  item?: MenuDish;
  categories: { id: string; name: string; icon: string }[];
  initialCatId: string;
  onSave: (i: ItemDraft, catId: string) => void;
  onClose: () => void;
  busy: boolean;
}) {
  const [name, setName]     = useState(item?.name ?? "");
  const [desc, setDesc]     = useState(item?.description ?? "");
  const [price, setPrice]   = useState(item ? String(item.price) : "");
  const [avail, setAvail]   = useState(item?.available ?? true);
  const [special, setSpecial] = useState(item?.special ?? false);
  const [catId, setCatId]   = useState(initialCatId);

  const inp = (extra?: React.CSSProperties): React.CSSProperties => ({
    width: "100%", padding: "11px 14px", borderRadius: 12, border: "1.5px solid var(--c-line)",
    background: "var(--c-tint)", fontSize: 14, color: "var(--c-text)", outline: "none", fontFamily: "inherit", ...extra,
  });

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 70, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)", padding: "1.25rem" }} onClick={onClose}>
      <div className="anim-scale-in" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 500, maxHeight: "90dvh", overflowY: "auto", background: "var(--c-surface)", borderRadius: 24, boxShadow: "var(--s-xl)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 20px 0" }}>
          <h3 style={{ fontWeight: 800, fontSize: 18, color: "var(--c-text)", letterSpacing: "-0.02em" }}>{item ? "Modifier le plat" : "Nouveau plat"}</h3>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--c-tint)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={15} style={{ color: "var(--c-text-3)" }} />
          </button>
        </div>

        <div style={{ padding: "18px 20px 22px", display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Photo (placeholder for now - Storage à l'étape 5) */}
          <div style={{ height: 110, borderRadius: 16, border: "2px dashed var(--c-line-2)", background: "var(--c-tint)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--c-surface)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ImageIcon size={16} style={{ color: "var(--c-accent)" }} />
            </div>
            <p style={{ fontSize: 12, color: "var(--c-text-4)", fontWeight: 600 }}>Photo bientôt disponible</p>
          </div>

          <div>
            <label style={labelSt}>Catégorie *</label>
            <select value={catId} onChange={(e) => setCatId(e.target.value)} style={{ ...inp(), cursor: "pointer" }}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label style={labelSt}>Nom du plat *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Thiéboudienne royale" style={inp()}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
          </div>
          <div>
            <label style={labelSt}>Description</label>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} placeholder="Ingrédients, accompagnements…" style={{ ...inp(), resize: "none" }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "end" }}>
            <div>
              <label style={labelSt}>Prix (FCFA) *</label>
              <div style={{ position: "relative" }}>
                <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="4 500" style={{ ...inp(), paddingRight: 64 }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
                <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 11, fontWeight: 700, color: "var(--c-accent)" }}>FCFA</span>
              </div>
            </div>
            <div style={{ paddingBottom: 2 }}>
              <label style={labelSt}>Dispo</label>
              <Toggle on={avail} onChange={() => setAvail((v) => !v)} />
            </div>
          </div>

          {/* Spécialité du jour */}
          <div role="switch" aria-checked={special} tabIndex={0}
            onClick={() => setSpecial((v) => !v)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSpecial((v) => !v); } }}
            style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 13, cursor: "pointer", border: `1.5px solid ${special ? "var(--c-accent)" : "var(--c-line)"}`, background: special ? "var(--c-accent-faint)" : "var(--c-tint)", transition: "all 0.15s ease" }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: special ? "var(--c-accent)" : "var(--c-surface)", border: special ? "none" : "1px solid var(--c-line)" }}>
              <Star size={16} fill={special ? "white" : "none"} style={{ color: special ? "white" : "var(--c-text-4)" }} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 13.5, fontWeight: 700, color: special ? "var(--c-accent)" : "var(--c-text-2)" }}>Spécialité du jour</p>
              <p style={{ fontSize: 11.5, color: "var(--c-text-4)", marginTop: 1 }}>Mise en avant sur votre carte</p>
            </div>
            <div style={{ width: 44, height: 26, borderRadius: 999, flexShrink: 0, background: special ? "var(--c-accent)" : "var(--c-line-2)", position: "relative", transition: "background 0.22s ease" }}>
              <div style={{ position: "absolute", top: 3, left: special ? 21 : 3, width: 20, height: 20, borderRadius: "50%", background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.20)", transition: "left 0.22s" }} />
            </div>
          </div>

          <button
            disabled={busy}
            onClick={() => { if (name && price && catId) onSave({ id: item?.id, name, description: desc, price: Number(price), available: avail, special }, catId); }}
            style={{ width: "100%", padding: "13px 0", borderRadius: 14, background: "linear-gradient(135deg, var(--c-accent) 0%, #C8622A 100%)", color: "white", fontSize: 15, fontWeight: 800, border: "none", cursor: "pointer", boxShadow: "0 6px 20px rgba(176,114,66,0.35)" }}
          >
            {busy ? "Enregistrement…" : item ? "Enregistrer" : "Ajouter le plat"}
          </button>
        </div>
      </div>
    </div>
  );
}
const labelSt: React.CSSProperties = { display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 };

/* ══ MAIN ══════════════════════════════════════════════════ */
export default function MenuPage() {
  const { restaurant, loading: rLoading } = useRestaurant();
  const rid = restaurant?.id;

  const [cats, setCats]     = useState<MenuCat[]>([]);
  const [items, setItems]   = useState<MenuDish[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState("");
  const [modal, setModal]   = useState<{ item?: MenuDish; catId: string } | null>(null);
  const [busy, setBusy]     = useState(false);
  const [newCat, setNewCat] = useState({ name: "", icon: DEFAULT_CAT_ICON });
  const [addingCat, setAddingCat] = useState(false);

  useEffect(() => {
    if (!rid) { if (!rLoading) setLoading(false); return; }
    setLoading(true);
    fetchMenu(rid).then(({ categories, items }) => {
      setCats(categories); setItems(items);
      setActiveId((a) => a || categories[0]?.id || "");
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [rid, rLoading]);

  const active = cats.find((c) => c.id === activeId) ?? cats[0];
  const ActiveIcon = active ? iconFor(active.icon) : UtensilsCrossed;
  const activeItems = active
    ? items.filter((i) => i.categoryId === active.id).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];
  const totalDishes = items.length;

  // Move a dish up/down within its category (persists new order)
  function moveItem(itemId: string, dir: -1 | 1) {
    if (!rid || !active) return;
    const idx = activeItems.findIndex((i) => i.id === itemId);
    const j = idx + dir;
    if (j < 0 || j >= activeItems.length) return;
    const arr = [...activeItems];
    [arr[idx], arr[j]] = [arr[j], arr[idx]];
    const orderedIds = arr.map((i) => i.id);
    setItems((prev) => prev.map((i) => {
      if (i.categoryId !== active.id) return i;
      const k = orderedIds.indexOf(i.id);
      return k >= 0 ? { ...i, order: k } : i;
    }));
    reorderItems(rid, orderedIds);
  }

  // Move a category up/down (persists new order)
  function moveCat(catId: string, dir: -1 | 1) {
    if (!rid) return;
    const sorted = [...cats].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const idx = sorted.findIndex((c) => c.id === catId);
    const j = idx + dir;
    if (j < 0 || j >= sorted.length) return;
    [sorted[idx], sorted[j]] = [sorted[j], sorted[idx]];
    const orderedIds = sorted.map((c) => c.id);
    setCats(sorted.map((c, k) => ({ ...c, order: k })));
    reorderCategories(rid, orderedIds);
  }

  async function saveItem(data: ItemDraft, catId: string) {
    if (!rid) return;
    setBusy(true);
    try {
      if (data.id) {
        await updateItem(rid, data.id, { categoryId: catId, name: data.name, description: data.description, price: data.price, available: data.available, special: data.special });
        setItems((prev) => prev.map((i) => i.id === data.id ? { ...i, categoryId: catId, name: data.name, description: data.description, price: data.price, available: data.available, special: data.special } : i));
      } else {
        const order = items.filter((i) => i.categoryId === catId).length;
        const id = await addItem(rid, { categoryId: catId, name: data.name, description: data.description, price: data.price, available: data.available, special: data.special, tags: [], order });
        setItems((prev) => [...prev, { id, categoryId: catId, name: data.name, description: data.description, price: data.price, available: data.available, special: data.special, tags: [], order }]);
      }
      setActiveId(catId);
      setModal(null);
    } finally { setBusy(false); }
  }

  async function toggleAvail(itemId: string) {
    if (!rid) return;
    const it = items.find((i) => i.id === itemId); if (!it) return;
    setItems((prev) => prev.map((i) => i.id === itemId ? { ...i, available: !i.available } : i));
    await updateItem(rid, itemId, { available: !it.available });
  }
  async function toggleSpecial(itemId: string) {
    if (!rid) return;
    const it = items.find((i) => i.id === itemId); if (!it) return;
    setItems((prev) => prev.map((i) => i.id === itemId ? { ...i, special: !i.special } : i));
    await updateItem(rid, itemId, { special: !it.special });
  }
  async function removeItem(itemId: string) {
    if (!rid) return;
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    await deleteItem(rid, itemId);
  }
  async function addCat() {
    if (!rid || !newCat.name.trim()) return;
    const id = await addCategory(rid, { name: newCat.name.trim(), icon: newCat.icon, order: cats.length });
    setCats((c) => [...c, { id, name: newCat.name.trim(), icon: newCat.icon, order: cats.length }]);
    setActiveId(id);
    setNewCat({ name: "", icon: DEFAULT_CAT_ICON });
    setAddingCat(false);
  }
  async function removeCat(catId: string) {
    if (!rid) return;
    setCats((prev) => { const next = prev.filter((c) => c.id !== catId); if (activeId === catId) setActiveId(next[0]?.id ?? ""); return next; });
    setItems((prev) => prev.filter((i) => i.categoryId !== catId));
    await deleteCategory(rid, catId);
  }

  const showLoading = rLoading || loading;

  return (
    <div style={{ minHeight: "100dvh", background: "var(--c-bg)" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(120deg, #1C1410 0%, #2D1A0A 100%)", padding: "clamp(1.5rem,3vw,2.5rem) clamp(1.25rem,4vw,2.5rem) 3.25rem", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(245,166,35,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 980, margin: "0 auto", position: "relative" }}>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "rgba(255,255,255,0.40)", marginBottom: 8 }}>Menu & Plats</p>
          <h1 style={{ fontWeight: 800, fontSize: "clamp(1.5rem,3vw,2.25rem)", color: "white", letterSpacing: "-0.025em", lineHeight: 1.1 }}>Gestion du menu</h1>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.45)", marginTop: 6 }}>{cats.length} catégories · {totalDishes} plats</p>
        </div>
      </div>

      <div style={{ maxWidth: 980, margin: "0 auto", padding: "0 clamp(1.25rem,4vw,2.5rem)", marginTop: -24 }}>
        {showLoading ? (
          <div style={{ padding: "4rem", textAlign: "center", color: "var(--c-text-4)", fontWeight: 600 }}>Chargement du menu…</div>
        ) : (
          <>
            {/* Tip */}
            <div className="anim-fade-up" style={{ display: "flex", gap: 10, padding: "12px 16px", borderRadius: 14, background: "var(--c-surface)", border: "1px solid var(--c-line)", boxShadow: "var(--s-sm)", marginBottom: 20 }}>
              <Lightbulb size={16} style={{ color: "var(--c-accent)", flexShrink: 0 }} />
              <p style={{ fontSize: 13, color: "var(--c-text-2)", lineHeight: 1.5 }}>
                <strong>Astuce :</strong> si un plat est épuisé, utilisez le bouton <strong>ON/OFF</strong> - il s'affiche « Indisponible » côté client mais reste dans votre carte.
              </p>
            </div>

            <div className="menu-cols anim-fade-up">
              {/* Left: CATEGORIES */}
              <aside className="menu-side">
                <div style={{ background: "var(--c-surface)", borderRadius: 18, border: "1px solid var(--c-line)", boxShadow: "var(--s-xs)", padding: 10 }}>
                  <p className="menu-cat-header" style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--c-text-4)", padding: "8px 10px 10px" }}>Catégories</p>

                  <div className="menu-catlist">
                    {[...cats].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((cat, ci, arr) => {
                      const on = cat.id === activeId;
                      const CatIcon = iconFor(cat.icon);
                      return (
                        <div key={cat.id} style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                          <button onClick={() => setActiveId(cat.id)}
                            style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 12, cursor: "pointer", textAlign: "left", border: `1px solid ${on ? "var(--c-accent-subtle)" : "transparent"}`, background: on ? "var(--c-accent-faint)" : "transparent", transition: "all 0.15s ease" }}>
                            <CatIcon size={16} strokeWidth={1.75} style={{ color: on ? "var(--c-accent)" : "var(--c-text-3)", flexShrink: 0 }} />
                            <span style={{ flex: 1, minWidth: 0, fontSize: 13.5, fontWeight: on ? 800 : 600, color: on ? "var(--c-accent)" : "var(--c-text-2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{cat.name}</span>
                            <span className="menu-catcount" style={{ fontSize: 11, fontWeight: 700, padding: "1px 7px", borderRadius: 999, background: on ? "var(--c-accent)" : "var(--c-tint)", color: on ? "white" : "var(--c-text-4)", flexShrink: 0 }}>{items.filter((i) => i.categoryId === cat.id).length}</span>
                          </button>
                          {on && (
                            <>
                              <ReorderCtl onUp={() => moveCat(cat.id, -1)} onDown={() => moveCat(cat.id, 1)} isFirst={ci === 0} isLast={ci === arr.length - 1} dark />
                              <button onClick={() => removeCat(cat.id)} title="Supprimer la catégorie" style={{ width: 28, height: 28, borderRadius: 8, flexShrink: 0, background: "#FEE2E2", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <Trash2 size={12} style={{ color: "#E05C4A" }} />
                              </button>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Add category */}
                  <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px solid var(--c-line)" }}>
                    {addingCat ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 4 }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                          {CAT_ICONS.map(({ key, Icon }) => (
                            <button key={key} type="button" onClick={() => setNewCat((n) => ({ ...n, icon: key }))} title={key}
                              style={{ width: 28, height: 28, borderRadius: 8, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", border: `1.5px solid ${newCat.icon === key ? "var(--c-accent)" : "var(--c-line)"}`, background: newCat.icon === key ? "var(--c-accent-faint)" : "var(--c-surface)" }}>
                              <Icon size={14} style={{ color: newCat.icon === key ? "var(--c-accent)" : "var(--c-text-3)" }} />
                            </button>
                          ))}
                        </div>
                        <input autoFocus value={newCat.name} onChange={(e) => setNewCat((n) => ({ ...n, name: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && addCat()}
                          placeholder="Nom de la catégorie" style={{ width: "100%", padding: "9px 12px", borderRadius: 10, border: "1.5px solid var(--c-accent)", background: "var(--c-surface)", fontSize: 13, color: "var(--c-text)", outline: "none", fontFamily: "inherit" }} />
                        <div style={{ display: "flex", gap: 6 }}>
                          <button onClick={addCat} style={{ flex: 1, padding: "9px 0", borderRadius: 10, background: "var(--c-accent)", color: "white", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700 }}>Ajouter</button>
                          <button onClick={() => { setAddingCat(false); setNewCat({ name: "", icon: DEFAULT_CAT_ICON }); }} style={{ padding: "9px 12px", borderRadius: 10, background: "var(--c-tint)", border: "1px solid var(--c-line)", cursor: "pointer", display: "flex", alignItems: "center" }}>
                            <X size={13} style={{ color: "var(--c-text-3)" }} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button onClick={() => setAddingCat(true)}
                        style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "10px 12px", borderRadius: 12, border: "1.5px dashed var(--c-line-2)", background: "transparent", fontSize: 13, fontWeight: 700, color: "var(--c-accent)", cursor: "pointer" }}>
                        <Plus size={14} /> Ajouter une catégorie
                      </button>
                    )}
                  </div>
                </div>
              </aside>

              {/* Right: DISHES */}
              <div>
                {cats.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "5rem 2rem", borderRadius: 20, border: "2px dashed var(--c-line-2)", background: "var(--c-tint)" }}>
                    <ClipboardList size={38} strokeWidth={1.5} style={{ color: "var(--c-text-4)", marginBottom: 14 }} />
                    <p style={{ fontWeight: 700, fontSize: 16, color: "var(--c-text)", marginBottom: 8 }}>Commencez votre carte</p>
                    <p style={{ fontSize: 13, color: "var(--c-text-4)" }}>Ajoutez une catégorie à gauche pour commencer</p>
                  </div>
                ) : active ? (
                  <>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <ActiveIcon size={22} strokeWidth={1.75} style={{ color: "var(--c-accent)" }} />
                        <h2 style={{ fontWeight: 800, fontSize: "clamp(1.2rem,3vw,1.5rem)", color: "var(--c-text)", letterSpacing: "-0.02em" }}>{active.name}</h2>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: "var(--c-tint)", color: "var(--c-text-4)" }}>{activeItems.length}</span>
                      </div>
                      <button onClick={() => setModal({ catId: active.id })} style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 18px", borderRadius: 999, background: "var(--c-accent)", color: "white", fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer", boxShadow: "0 4px 14px rgba(176,114,66,0.30)" }}>
                        <Plus size={15} /> Ajouter un plat
                      </button>
                    </div>

                    {activeItems.length === 0 ? (
                      <div style={{ textAlign: "center", padding: "4rem 2rem", borderRadius: 20, border: "2px dashed var(--c-line-2)", background: "var(--c-tint)" }}>
                        <ActiveIcon size={38} strokeWidth={1.5} style={{ color: "var(--c-text-4)", marginBottom: 14 }} />
                        <p style={{ fontWeight: 700, fontSize: 16, color: "var(--c-text)", marginBottom: 8 }}>Aucun plat dans « {active.name} »</p>
                        <button onClick={() => setModal({ catId: active.id })} style={{ marginTop: 8, display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 22px", borderRadius: 999, background: "var(--c-accent)", color: "white", fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer" }}>
                          <Plus size={15} /> Ajouter un plat
                        </button>
                      </div>
                    ) : (
                      <div style={{ background: "var(--c-surface)", borderRadius: 18, border: "1px solid var(--c-line)", boxShadow: "var(--s-xs)", overflow: "hidden" }}>
                        {activeItems.map((item, i) => (
                          <DishRow key={item.id} item={item} first={i === 0} last={i === activeItems.length - 1}
                            onEdit={() => setModal({ item, catId: item.categoryId })}
                            onDelete={() => removeItem(item.id)}
                            onToggle={() => toggleAvail(item.id)}
                            onToggleSpecial={() => toggleSpecial(item.id)}
                            onMoveUp={() => moveItem(item.id, -1)}
                            onMoveDown={() => moveItem(item.id, 1)}
                          />
                        ))}
                      </div>
                    )}
                  </>
                ) : null}
              </div>
            </div>
          </>
        )}
      </div>

      <div style={{ height: "4rem" }} />

      {modal && (
        <ItemModal
          item={modal.item}
          categories={cats}
          initialCatId={modal.catId || cats[0]?.id || ""}
          busy={busy}
          onSave={saveItem}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}

/* ── Reorder control (stacked up/down) ──────────────────────── */
function ReorderCtl({ onUp, onDown, isFirst, isLast, dark = false }: {
  onUp: () => void; onDown: () => void; isFirst: boolean; isLast: boolean; dark?: boolean;
}) {
  const base = (disabled: boolean): React.CSSProperties => ({
    width: 20, height: 15, display: "flex", alignItems: "center", justifyContent: "center",
    border: "none", background: "transparent", cursor: disabled ? "default" : "pointer",
    color: dark ? "var(--c-text-4)" : "var(--c-text-4)",
    opacity: disabled ? 0.25 : 1, padding: 0, borderRadius: 4, transition: "color 0.12s ease",
  });
  return (
    <div style={{ display: "flex", flexDirection: "column", flexShrink: 0 }}>
      <button aria-label="Monter" disabled={isFirst} onClick={onUp} style={base(isFirst)}
        onMouseEnter={(e) => { if (!isFirst) (e.currentTarget as HTMLElement).style.color = "var(--c-accent)"; }}
        onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--c-text-4)")}>
        <ChevronUp size={14} />
      </button>
      <button aria-label="Descendre" disabled={isLast} onClick={onDown} style={base(isLast)}
        onMouseEnter={(e) => { if (!isLast) (e.currentTarget as HTMLElement).style.color = "var(--c-accent)"; }}
        onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "var(--c-text-4)")}>
        <ChevronDown size={14} />
      </button>
    </div>
  );
}

/* ── Dish row (admin) ─────────────────────────────────────── */
function DishRow({ item, first, last, onEdit, onDelete, onToggle, onToggleSpecial, onMoveUp, onMoveDown }: {
  item: MenuDish; first: boolean; last: boolean;
  onEdit: () => void; onDelete: () => void; onToggle: () => void; onToggleSpecial: () => void;
  onMoveUp: () => void; onMoveDown: () => void;
}) {
  const unavailable = !item.available;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderTop: first ? "none" : "1px solid var(--c-line)", opacity: unavailable ? 0.6 : 1 }}>
      <ReorderCtl onUp={onMoveUp} onDown={onMoveDown} isFirst={first} isLast={last} />
      <div style={{ width: 60, height: 60, borderRadius: 14, flexShrink: 0, background: "linear-gradient(135deg, var(--c-tint) 0%, var(--c-tint-2) 100%)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <ImageIcon size={20} style={{ color: "var(--c-text-4)", opacity: 0.6 }} />
        {item.special && (
          <div style={{ position: "absolute", top: -6, left: -6, width: 22, height: 22, borderRadius: "50%", background: "var(--c-accent)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 6px rgba(176,114,66,0.5)" }}>
            <Star size={11} fill="white" style={{ color: "white" }} />
          </div>
        )}
      </div>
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
