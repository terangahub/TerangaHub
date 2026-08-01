"use client";
import { useEffect, useState } from "react";
import { Plus, X, Edit2, Trash2, CalendarDays, Megaphone, Sparkles } from "lucide-react";
import { useRestaurant } from "@/lib/restaurant-context";
import { fetchEvents, addEvent, updateEvent, deleteEvent, type RestoEvent } from "@/lib/events";

const xof = (v: number) =>
  isNaN(v) ? "-" : new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(v);
function uid() { return Math.random().toString(36).slice(2, 9); }

type EventData = Omit<RestoEvent, "id">;

/* ── Small toggle ─────────────────────────────────────────── */
function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange} style={{ width: 44, height: 26, borderRadius: 999, flexShrink: 0, background: on ? "var(--c-accent)" : "var(--c-line-2)", border: "none", cursor: "pointer", position: "relative", transition: "background 0.22s ease", boxShadow: on ? "0 0 12px rgba(176,114,66,0.35)" : "none" }}>
      <div style={{ position: "absolute", top: 3, left: on ? 21 : 3, width: 20, height: 20, borderRadius: "50%", background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.20)", transition: "left 0.22s cubic-bezier(0.34,1.56,0.64,1)" }} />
    </button>
  );
}

/* ── Event modal (centered) ───────────────────────────────── */
type DishDraft = { id: string; name: string; price: string };
function EventModal({ ev, onSave, onClose }: { ev?: RestoEvent; onSave: (data: EventData, id?: string) => Promise<void>; onClose: () => void }) {
  const [busy, setBusy]     = useState(false);
  const [err, setErr]       = useState("");
  const [title, setTitle]   = useState(ev?.title ?? "");
  const [desc, setDesc]     = useState(ev?.description ?? "");
  const [date, setDate]     = useState(ev?.date ?? "");
  const [pub, setPub]       = useState(ev?.published ?? true);
  const [dishes, setDishes] = useState<DishDraft[]>(ev?.dishes.map((d) => ({ id: d.id, name: d.name, price: String(d.price) })) ?? []);

  const inp = (extra?: React.CSSProperties): React.CSSProperties => ({
    width: "100%", padding: "11px 14px", borderRadius: 12, border: "1.5px solid var(--c-line)",
    background: "var(--c-tint)", fontSize: 14, color: "var(--c-text)", outline: "none", fontFamily: "inherit", ...extra,
  });

  function addDish() { setDishes((d) => [...d, { id: uid(), name: "", price: "" }]); }
  function updDish(id: string, patch: Partial<DishDraft>) { setDishes((d) => d.map((x) => x.id === id ? { ...x, ...patch } : x)); }
  function delDish(id: string) { setDishes((d) => d.filter((x) => x.id !== id)); }

  async function submit() {
    if (!title.trim() || !date) { setErr("Le titre et la date sont obligatoires."); return; }
    setErr(""); setBusy(true);
    try {
      await onSave({
        title: title.trim(), description: desc, date, published: pub,
        dishes: dishes.filter((d) => d.name.trim()).map((d) => ({ id: d.id, name: d.name.trim(), price: Number(d.price) || 0 })),
      }, ev?.id);
      onClose();
    } catch (e) {
      console.error("Échec enregistrement événement:", e);
      setErr("Erreur lors de l'enregistrement. Vérifiez votre connexion et vos règles Firestore.");
    } finally { setBusy(false); }
  }

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 70, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)", padding: "1.25rem" }} onClick={onClose}>
      <div className="anim-scale-in" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 540, maxHeight: "90dvh", overflowY: "auto", background: "var(--c-surface)", borderRadius: 24, boxShadow: "var(--s-xl)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 20px 0" }}>
          <h3 style={{ fontWeight: 800, fontSize: 18, color: "var(--c-text)", letterSpacing: "-0.02em" }}>{ev ? "Modifier l'événement" : "Nouvel événement"}</h3>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--c-tint)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={15} style={{ color: "var(--c-text-3)" }} />
          </button>
        </div>

        <div style={{ padding: "18px 20px 22px", display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={lbl}>Titre de l'événement *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Soirée Tabaski" style={inp()}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "end" }}>
            <div>
              <label style={lbl}>Date *</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inp()}
                onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
            </div>
            <div style={{ paddingBottom: 2 }}>
              <label style={lbl}>Publié</label>
              <Toggle on={pub} onChange={() => setPub((v) => !v)} />
            </div>
          </div>

          <div>
            <label style={lbl}>Description</label>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} placeholder="Décrivez l'événement, l'ambiance, ce qui attend vos clients…"
              style={{ ...inp(), resize: "none" }} onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
          </div>

          {/* Dedicated menu */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <label style={lbl}>Menu dédié</label>
              <span style={{ fontSize: 11, color: "var(--c-text-4)" }}>{dishes.length} plat{dishes.length > 1 ? "s" : ""}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {dishes.map((d) => (
                <div key={d.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input value={d.name} onChange={(e) => updDish(d.id, { name: e.target.value })} placeholder="Nom du plat" style={{ ...inp(), flex: 1, padding: "9px 12px" }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
                  <div style={{ position: "relative", width: 130, flexShrink: 0 }}>
                    <input type="number" value={d.price} onChange={(e) => updDish(d.id, { price: e.target.value })} placeholder="Prix" style={{ ...inp(), padding: "9px 44px 9px 12px" }}
                      onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
                    <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", fontSize: 10, fontWeight: 700, color: "var(--c-accent)" }}>FCFA</span>
                  </div>
                  <button onClick={() => delDish(d.id)} style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0, background: "#FEE2E2", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Trash2 size={13} style={{ color: "#E05C4A" }} />
                  </button>
                </div>
              ))}
              <button onClick={addDish} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "10px 0", borderRadius: 12, border: "1.5px dashed var(--c-line-2)", background: "transparent", fontSize: 13, fontWeight: 700, color: "var(--c-accent)", cursor: "pointer" }}>
                <Plus size={14} /> Ajouter un plat au menu
              </button>
            </div>
          </div>

          {err && (
            <div style={{ padding: "10px 14px", borderRadius: 12, background: "var(--c-red-bg)", border: "1px solid var(--c-red)" }}>
              <p style={{ fontSize: 13, color: "var(--c-red)", fontWeight: 600 }}>{err}</p>
            </div>
          )}

          <button disabled={busy} onClick={submit}
            style={{ width: "100%", padding: "13px 0", borderRadius: 14, background: "linear-gradient(135deg, var(--c-accent) 0%, #C8622A 100%)", color: "white", fontSize: 15, fontWeight: 800, border: "none", cursor: "pointer", boxShadow: "0 6px 20px rgba(176,114,66,0.35)" }}>
            {busy ? "Enregistrement…" : ev ? "Enregistrer" : "Créer l'événement"}
          </button>
        </div>
      </div>
    </div>
  );
}
const lbl: React.CSSProperties = { display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 };

/* ══ MAIN ══════════════════════════════════════════════════ */
export default function EventsPage() {
  const { restaurant, loading: rLoading } = useRestaurant();
  const rid = restaurant?.id;

  const [events, setEvents] = useState<RestoEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal]   = useState<{ ev?: RestoEvent } | null>(null);

  useEffect(() => {
    if (!rid) { if (!rLoading) setLoading(false); return; }
    setLoading(true);
    fetchEvents(rid).then((es) => { setEvents(es); setLoading(false); }).catch(() => setLoading(false));
  }, [rid, rLoading]);

  // Throws on failure - the modal surfaces the error and only closes on success.
  async function save(data: EventData, id?: string) {
    if (!rid) throw new Error("Restaurant introuvable");
    if (id) {
      await updateEvent(rid, id, data);
      setEvents((es) => es.map((e) => e.id === id ? { id, ...data } : e).sort((a, b) => b.date.localeCompare(a.date)));
    } else {
      const newId = await addEvent(rid, data);
      setEvents((es) => [{ id: newId, ...data }, ...es].sort((a, b) => b.date.localeCompare(a.date)));
    }
  }
  async function del(id: string) {
    if (!rid) return;
    setEvents((es) => es.filter((e) => e.id !== id));
    await deleteEvent(rid, id);
  }
  async function togglePub(id: string) {
    if (!rid) return;
    const ev = events.find((e) => e.id === id); if (!ev) return;
    setEvents((es) => es.map((e) => e.id === id ? { ...e, published: !e.published } : e));
    await updateEvent(rid, id, { published: !ev.published });
  }

  const fmtDate = (d: string) => new Date(d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const showLoading = rLoading || loading;

  return (
    <div style={{ minHeight: "100dvh", background: "var(--c-bg)" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(120deg, #1C1410 0%, #2D1A0A 100%)", padding: "clamp(1.5rem,3vw,2.5rem) clamp(1.25rem,4vw,2.5rem) 3.25rem", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -40, right: -30, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(238,9,121,0.14) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 900, margin: "0 auto", position: "relative" }}>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "rgba(255,255,255,0.40)", marginBottom: 8 }}>Annonces</p>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div>
              <h1 style={{ fontWeight: 800, fontSize: "clamp(1.5rem,3vw,2.25rem)", color: "white", letterSpacing: "-0.025em", lineHeight: 1.1 }}>Événements & Annonces</h1>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.45)", marginTop: 6 }}>Créez un événement avec son menu dédié pour l'occasion</p>
            </div>
            <button onClick={() => setModal({})} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: 999, background: "var(--c-accent)", color: "white", fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer", boxShadow: "0 4px 16px rgba(176,114,66,0.45)" }}>
              <Plus size={15} /> Nouvel événement
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 clamp(1.25rem,4vw,2.5rem)", marginTop: -24 }}>
        {showLoading ? (
          <div style={{ padding: "4rem", textAlign: "center", color: "var(--c-text-4)", fontWeight: 600 }}>Chargement…</div>
        ) : events.length === 0 ? (
          <div className="anim-fade-up" style={{ textAlign: "center", padding: "4rem 2rem", borderRadius: 22, border: "2px dashed var(--c-line-2)", background: "var(--c-tint)" }}>
            <div style={{ width: 60, height: 60, borderRadius: 18, background: "var(--c-accent-faint)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <Megaphone size={26} style={{ color: "var(--c-accent)" }} />
            </div>
            <p style={{ fontWeight: 700, fontSize: 17, color: "var(--c-text)", marginBottom: 8 }}>Aucun événement pour l'instant</p>
            <p style={{ fontSize: 13, color: "var(--c-text-4)", marginBottom: 22, maxWidth: "34ch", marginInline: "auto" }}>
              Annoncez une soirée spéciale, une fête ou un menu événementiel à vos clients.
            </p>
            <button onClick={() => setModal({})} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 24px", borderRadius: 999, background: "var(--c-accent)", color: "white", fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer" }}>
              <Plus size={15} /> Créer un événement
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingBottom: "4rem" }}>
            {events.map((ev, i) => (
              <div key={ev.id} className="anim-fade-up" style={{ animationDelay: `${i * 0.05}s`, borderRadius: 22, background: "var(--c-surface)", border: "1px solid var(--c-line)", boxShadow: "var(--s-sm)", overflow: "hidden" }}>
                <div style={{ height: 6, background: ev.published ? "linear-gradient(90deg, var(--c-accent) 0%, #EE0979 100%)" : "var(--c-line-2)" }} />
                <div style={{ padding: "18px 20px 20px" }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
                        <Sparkles size={16} style={{ color: "var(--c-accent)" }} />
                        <h2 style={{ fontWeight: 800, fontSize: 18, color: "var(--c-text)", letterSpacing: "-0.02em" }}>{ev.title}</h2>
                        <span style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", padding: "3px 9px", borderRadius: 999, background: ev.published ? "var(--c-green-bg)" : "var(--c-tint)", color: ev.published ? "var(--c-green)" : "var(--c-text-4)" }}>
                          {ev.published ? "Publié" : "Brouillon"}
                        </span>
                      </div>
                      <p style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "var(--c-text-3)", fontWeight: 600, marginBottom: 8 }}>
                        <CalendarDays size={13} style={{ color: "var(--c-accent)" }} /> {fmtDate(ev.date)}
                      </p>
                      {ev.description && <p style={{ fontSize: 13.5, color: "var(--c-text-2)", lineHeight: 1.6, maxWidth: "62ch" }}>{ev.description}</p>}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                      <Toggle on={ev.published} onChange={() => togglePub(ev.id)} />
                      <button onClick={() => setModal({ ev })} title="Modifier" style={{ width: 34, height: 34, borderRadius: 10, background: "var(--c-tint)", border: "1px solid var(--c-line)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Edit2 size={13} style={{ color: "var(--c-text-3)" }} />
                      </button>
                      <button onClick={() => del(ev.id)} title="Supprimer" style={{ width: 34, height: 34, borderRadius: 10, background: "#FEE2E2", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Trash2 size={13} style={{ color: "#E05C4A" }} />
                      </button>
                    </div>
                  </div>

                  {ev.dishes.length > 0 && (
                    <div style={{ marginTop: 16, padding: "14px 16px", borderRadius: 16, background: "var(--c-tint)", border: "1px solid var(--c-line)" }}>
                      <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.09em", color: "var(--c-text-4)", marginBottom: 10 }}>Menu dédié</p>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {ev.dishes.map((d) => (
                          <div key={d.id} style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                            <span style={{ fontWeight: 600, fontSize: 13.5, color: "var(--c-text)" }}>{d.name}</span>
                            <div style={{ flex: 1, borderBottom: "1.5px dotted var(--c-line-2)", transform: "translateY(-3px)" }} />
                            <span style={{ fontWeight: 800, fontSize: 13.5, color: "var(--c-accent)", whiteSpace: "nowrap" }}>{xof(d.price)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && <EventModal ev={modal.ev} onSave={save} onClose={() => setModal(null)} />}
    </div>
  );
}
