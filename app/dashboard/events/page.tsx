"use client";
import { useState } from "react";
import { Plus, X, Edit2, Trash2, CalendarDays, Megaphone, Sparkles } from "lucide-react";

type EventDish = { id: string; name: string; price: string };
type SpecialEvent = {
  id: string;
  title: string;
  description: string;
  date: string;      // YYYY-MM-DD
  published: boolean;
  dishes: EventDish[];
};

const xof = (v: string) => {
  const n = parseFloat(v);
  return isNaN(n) ? "—" : new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF", minimumFractionDigits: 0 }).format(n);
};
function uid() { return Math.random().toString(36).slice(2, 9); }

const INITIAL: SpecialEvent[] = [
  {
    id: "e1",
    title: "Soirée Tabaski",
    description: "Une soirée festive avec un menu spécial fête du mouton, musique live et ambiance conviviale.",
    date: "2026-08-15",
    published: true,
    dishes: [
      { id: "d1", name: "Méchoui d'agneau", price: "12000" },
      { id: "d2", name: "Riz au gras Tabaski", price: "5000" },
      { id: "d3", name: "Dégué maison", price: "2000" },
    ],
  },
];

/* ── Small toggle ─────────────────────────────────────────── */
function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange} style={{ width: 44, height: 26, borderRadius: 999, flexShrink: 0, background: on ? "var(--c-accent)" : "var(--c-line-2)", border: "none", cursor: "pointer", position: "relative", transition: "background 0.22s ease", boxShadow: on ? "0 0 12px rgba(176,114,66,0.35)" : "none" }}>
      <div style={{ position: "absolute", top: 3, left: on ? 21 : 3, width: 20, height: 20, borderRadius: "50%", background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.20)", transition: "left 0.22s cubic-bezier(0.34,1.56,0.64,1)" }} />
    </button>
  );
}

/* ── Event modal (centered) ───────────────────────────────── */
function EventModal({ ev, onSave, onClose }: { ev?: SpecialEvent; onSave: (e: SpecialEvent) => void; onClose: () => void }) {
  const [title, setTitle]   = useState(ev?.title ?? "");
  const [desc, setDesc]     = useState(ev?.description ?? "");
  const [date, setDate]     = useState(ev?.date ?? "");
  const [pub, setPub]       = useState(ev?.published ?? true);
  const [dishes, setDishes] = useState<EventDish[]>(ev?.dishes ?? []);

  const inp = (extra?: React.CSSProperties): React.CSSProperties => ({
    width: "100%", padding: "11px 14px", borderRadius: 12, border: "1.5px solid var(--c-line)",
    background: "var(--c-tint)", fontSize: 14, color: "var(--c-text)", outline: "none", fontFamily: "inherit", ...extra,
  });

  function addDish() { setDishes((d) => [...d, { id: uid(), name: "", price: "" }]); }
  function updDish(id: string, patch: Partial<EventDish>) { setDishes((d) => d.map((x) => x.id === id ? { ...x, ...patch } : x)); }
  function delDish(id: string) { setDishes((d) => d.filter((x) => x.id !== id)); }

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
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Titre de l'événement *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Soirée Tabaski" style={inp()}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "end" }}>
            <div>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Date *</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inp()}
                onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
            </div>
            <div style={{ paddingBottom: 2 }}>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>Publié</label>
              <Toggle on={pub} onChange={() => setPub((v) => !v)} />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6 }}>Description</label>
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} placeholder="Décrivez l'événement, l'ambiance, ce qui attend vos clients…"
              style={{ ...inp(), resize: "none" }} onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
          </div>

          {/* Dedicated menu */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Menu dédié</label>
              <span style={{ fontSize: 11, color: "var(--c-text-4)" }}>{dishes.length} plat{dishes.length > 1 ? "s" : ""}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {dishes.map((d) => (
                <div key={d.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input value={d.name} onChange={(e) => updDish(d.id, { name: e.target.value })} placeholder="Nom du plat"
                    style={{ ...inp(), flex: 1, padding: "9px 12px" }}
                    onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
                  <div style={{ position: "relative", width: 130, flexShrink: 0 }}>
                    <input type="number" value={d.price} onChange={(e) => updDish(d.id, { price: e.target.value })} placeholder="Prix"
                      style={{ ...inp(), padding: "9px 44px 9px 12px" }}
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

          <button
            onClick={() => { if (title && date) onSave({ id: ev?.id ?? uid(), title, description: desc, date, published: pub, dishes: dishes.filter((d) => d.name.trim()) }); }}
            style={{ width: "100%", padding: "13px 0", borderRadius: 14, background: "linear-gradient(135deg, var(--c-accent) 0%, #C8622A 100%)", color: "white", fontSize: 15, fontWeight: 800, border: "none", cursor: "pointer", boxShadow: "0 6px 20px rgba(176,114,66,0.35)" }}
          >
            {ev ? "Enregistrer" : "Créer l'événement"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══ MAIN ══════════════════════════════════════════════════ */
export default function EventsPage() {
  const [events, setEvents] = useState<SpecialEvent[]>(INITIAL);
  const [modal, setModal]   = useState<{ ev?: SpecialEvent } | null>(null);

  function save(ev: SpecialEvent) {
    setEvents((es) => es.some((e) => e.id === ev.id) ? es.map((e) => e.id === ev.id ? ev : e) : [ev, ...es]);
    setModal(null);
  }
  function del(id: string) { setEvents((es) => es.filter((e) => e.id !== id)); }
  function togglePub(id: string) { setEvents((es) => es.map((e) => e.id === id ? { ...e, published: !e.published } : e)); }

  const fmtDate = (d: string) => new Date(d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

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

        {events.length === 0 ? (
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
                {/* Accent strip */}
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

                    {/* Controls */}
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

                  {/* Dedicated menu */}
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
