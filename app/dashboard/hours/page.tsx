"use client";
import { useState, useEffect } from "react";
import { Save, Check, Plus, X, Info, Calendar } from "lucide-react";
import { useRestaurant } from "@/lib/restaurant-context";
import { DEFAULT_HOURS, type DayKey, type DayConfig, type SpecialDay, type WeeklyHours } from "@/lib/hours";

const DAYS: { key: DayKey; label: string; short: string }[] = [
  { key: "monday",    label: "Lundi",    short: "Lun" },
  { key: "tuesday",   label: "Mardi",    short: "Mar" },
  { key: "wednesday", label: "Mercredi", short: "Mer" },
  { key: "thursday",  label: "Jeudi",    short: "Jeu" },
  { key: "friday",    label: "Vendredi", short: "Ven" },
  { key: "saturday",  label: "Samedi",   short: "Sam" },
  { key: "sunday",    label: "Dimanche", short: "Dim" },
];

/* Sélecteur d'heure 24h (deux menus HH : MM) - pas d'AM/PM. */
function TimeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [h, m] = (value || "00:00").split(":");
  const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
  const minsBase = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0")); // 00,05,…,55
  const mins = minsBase.includes(m) ? minsBase : [...minsBase, m].sort();

  const selStyle: React.CSSProperties = {
    appearance: "none", WebkitAppearance: "none", MozAppearance: "none",
    border: "none", background: "transparent", outline: "none",
    fontSize: 13, fontWeight: 700, color: "var(--c-text)", fontFamily: "inherit",
    cursor: "pointer", padding: "0 2px", textAlign: "center",
  };

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 1, padding: "7px 10px", borderRadius: 10, border: "1.5px solid var(--c-line)", background: "var(--c-surface)" }}>
      <select value={h} onChange={(e) => onChange(`${e.target.value}:${m}`)} style={selStyle} aria-label="Heures">
        {hours.map((x) => <option key={x} value={x}>{x}</option>)}
      </select>
      <span style={{ fontWeight: 800, color: "var(--c-text-3)" }}>:</span>
      <select value={m} onChange={(e) => onChange(`${h}:${e.target.value}`)} style={selStyle} aria-label="Minutes">
        {mins.map((x) => <option key={x} value={x}>{x}</option>)}
      </select>
    </div>
  );
}

export default function HoursPage() {
  const { restaurant, loading: rLoading, update } = useRestaurant();
  const [hours, setHours]           = useState<WeeklyHours>({ ...DEFAULT_HOURS });
  const [specials, setSpecials]     = useState<SpecialDay[]>([]);
  const [saved, setSaved]           = useState(false);
  const [saving, setSaving]         = useState(false);
  const [addingSpecial, setAdding]  = useState(false);
  const [ns, setNs]                 = useState<SpecialDay>({ date: "", label: "", closed: false, from: "12:00", to: "22:00" });

  useEffect(() => {
    if (!restaurant) return;
    setHours(restaurant.hours ? { ...DEFAULT_HOURS, ...restaurant.hours } : { ...DEFAULT_HOURS });
    setSpecials(restaurant.specialHours ?? []);
  }, [restaurant]);

  function upd(day: DayKey, patch: Partial<DayConfig>) {
    setHours((h) => ({ ...h, [day]: { ...h[day], ...patch } }));
    setSaved(false);
  }
  async function handleSave() {
    setSaving(true);
    await update({ hours, specialHours: specials });
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2500);
  }
  function addSpecial() {
    if (!ns.date) return;
    setSpecials((s) => [...s, { ...ns }]);
    setNs({ date: "", label: "", closed: false, from: "12:00", to: "22:00" });
    setAdding(false);
  }

  const TODAY = DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1].key;
  const openCount = Object.values(hours).filter((h) => h.open).length;

  return (
    <div style={{ minHeight: "100dvh", background: "var(--c-bg)" }}>

      {/* ── Header banner ──────────────────────────────── */}
      <div style={{
        background: "linear-gradient(120deg, #1C1410 0%, #2D1A0A 100%)",
        padding: "clamp(1.5rem,3vw,2.5rem) clamp(1.25rem,4vw,2.5rem) 3.5rem",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: -40, right: -30, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(102,126,234,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 780, margin: "0 auto", position: "relative" }}>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "rgba(255,255,255,0.40)", marginBottom: 8 }}>Horaires</p>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div>
              <h1 style={{ fontWeight: 800, fontSize: "clamp(1.5rem,3vw,2.25rem)", color: "white", letterSpacing: "-0.025em", lineHeight: 1.1 }}>
                Heures d'ouverture
              </h1>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.45)", marginTop: 6 }}>
                Ouvert {openCount} jour{openCount > 1 ? "s" : ""} sur 7
              </p>
            </div>
            <button
              onClick={handleSave}
              disabled={saving || rLoading}
              style={{
                display: "flex", alignItems: "center", gap: 8, padding: "10px 20px",
                borderRadius: 999, fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer",
                background: saved ? "#50C878" : "var(--c-accent)", color: "white",
                boxShadow: saved ? "0 4px 16px rgba(80,200,120,0.40)" : "0 4px 16px rgba(176,114,66,0.45)",
                transition: "all 0.3s ease",
              }}
            >
              {saved ? <Check size={14} /> : <Save size={14} />} {saving ? "Enregistrement…" : saved ? "Enregistré" : "Enregistrer"}
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 780, margin: "0 auto", padding: "0 clamp(1.25rem,4vw,2.5rem)", marginTop: -24 }}>

        {/* Info banner */}
        <div className="anim-fade-up" style={{ display: "flex", gap: 10, padding: "14px 18px", borderRadius: 16, background: "var(--c-surface)", border: "1px solid var(--c-line)", boxShadow: "var(--s-sm)", marginBottom: 24 }}>
          <div style={{ width: 30, height: 30, borderRadius: 9, background: "var(--c-accent-faint)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Info size={14} style={{ color: "var(--c-accent)" }} />
          </div>
          <p style={{ fontSize: 13, color: "var(--c-text-2)", lineHeight: 1.55 }}>
            Ces horaires sont affichés à vos visiteurs. La pause déjeuner est optionnelle - ajoutez-la si vous fermez entre les services.
          </p>
        </div>

        {/* ── Weekly cards ──────────────────────────────── */}
        <div className="anim-fade-up" style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: "2.5rem" }}>
          {DAYS.map(({ key, label, short }) => {
            const cfg = hours[key];
            const isToday = key === TODAY;
            return (
              <div
                key={key}
                style={{
                  padding: "16px 18px", borderRadius: 18,
                  background: "var(--c-surface)",
                  border: `1.5px solid ${isToday ? "var(--c-accent)" : "var(--c-line)"}`,
                  boxShadow: isToday ? "0 0 0 4px var(--c-accent-faint)" : "var(--s-xs)",
                  transition: "all 0.2s ease",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                  {/* Day badge */}
                  <div style={{
                    width: 46, height: 46, borderRadius: 13, flexShrink: 0,
                    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                    background: cfg.open ? (isToday ? "var(--c-accent)" : "var(--c-tint)") : "var(--c-tint)",
                  }}>
                    <span style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: cfg.open && isToday ? "white" : "var(--c-text-3)" }}>
                      {short}
                    </span>
                  </div>

                  {/* Label + today */}
                  <div style={{ minWidth: 74, flexShrink: 0 }}>
                    <p style={{ fontWeight: 700, fontSize: 14, color: isToday ? "var(--c-accent)" : "var(--c-text)" }}>{label}</p>
                    {isToday && <span style={{ fontSize: 10, fontWeight: 700, color: "var(--c-accent)" }}>Aujourd'hui</span>}
                  </div>

                  {/* Open toggle */}
                  <button
                    onClick={() => upd(key, { open: !cfg.open })}
                    style={{
                      flexShrink: 0, padding: "6px 16px", borderRadius: 999, fontSize: 12, fontWeight: 700,
                      border: `1.5px solid ${cfg.open ? "var(--c-accent)" : "var(--c-line)"}`,
                      background: cfg.open ? "var(--c-accent-faint)" : "var(--c-tint)",
                      color: cfg.open ? "var(--c-accent)" : "var(--c-text-4)",
                      cursor: "pointer", transition: "all 0.15s ease",
                    }}
                  >
                    {cfg.open ? "Ouvert" : "Fermé"}
                  </button>

                  {/* Times */}
                  {cfg.open && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <TimeInput value={cfg.from} onChange={(v) => upd(key, { from: v })} />
                      <span style={{ fontSize: 13, color: "var(--c-text-4)", fontWeight: 700 }}>-</span>
                      <TimeInput value={cfg.to} onChange={(v) => upd(key, { to: v })} />
                      <button
                        onClick={() => upd(key, { breakEnabled: !cfg.breakEnabled })}
                        style={{
                          fontSize: 11, fontWeight: 600, padding: "6px 11px", borderRadius: 9,
                          border: "1px solid var(--c-line)",
                          background: cfg.breakEnabled ? "var(--c-accent-faint)" : "transparent",
                          color: cfg.breakEnabled ? "var(--c-accent)" : "var(--c-text-4)", cursor: "pointer",
                        }}
                      >
                        {cfg.breakEnabled ? "− Pause" : "+ Pause"}
                      </button>
                    </div>
                  )}
                </div>

                {/* Break row */}
                {cfg.open && cfg.breakEnabled && (
                  <div className="anim-fade-up" style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, paddingTop: 12, borderTop: "1px dashed var(--c-line-2)", flexWrap: "wrap" }}>
                    <span style={{ fontSize: 12, color: "var(--c-text-4)", fontWeight: 700, width: 60, flexShrink: 0 }}>Pause</span>
                    <TimeInput value={cfg.breakFrom} onChange={(v) => upd(key, { breakFrom: v })} />
                    <span style={{ fontSize: 13, color: "var(--c-text-4)", fontWeight: 700 }}>-</span>
                    <TimeInput value={cfg.breakTo} onChange={(v) => upd(key, { breakTo: v })} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ── Special days ──────────────────────────────── */}
        <div className="anim-fade-up" style={{ marginBottom: "4rem" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "var(--c-accent-faint)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Calendar size={16} style={{ color: "var(--c-accent)" }} />
              </div>
              <div>
                <h2 style={{ fontWeight: 800, fontSize: 16, color: "var(--c-text)", letterSpacing: "-0.01em" }}>Horaires exceptionnels</h2>
                <p style={{ fontSize: 12, color: "var(--c-text-4)" }}>Jours fériés, événements, fermetures</p>
              </div>
            </div>
            <button
              onClick={() => setAdding(true)}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 999, background: "var(--c-surface)", border: "1.5px solid var(--c-line)", fontSize: 12, fontWeight: 700, color: "var(--c-text-3)", cursor: "pointer" }}
            >
              <Plus size={13} /> Ajouter
            </button>
          </div>

          {addingSpecial && (
            <div className="anim-scale-in" style={{ padding: 20, borderRadius: 18, background: "var(--c-surface)", border: "1.5px solid var(--c-accent)", boxShadow: "var(--s-md)", marginBottom: 12 }}>
              <p style={{ fontWeight: 700, fontSize: 14, color: "var(--c-text)", marginBottom: 16 }}>Nouveau jour exceptionnel</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: "var(--c-text-4)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Date</label>
                  <input type="date" value={ns.date} onChange={(e) => setNs((s) => ({ ...s, date: e.target.value }))}
                    style={{ padding: "9px 12px", borderRadius: 10, border: "1.5px solid var(--c-line)", background: "var(--c-tint)", fontSize: 13, color: "var(--c-text)", outline: "none", fontFamily: "inherit" }} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1, minWidth: 150 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: "var(--c-text-4)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Libellé</label>
                  <input type="text" placeholder="Ex: Tabaski, Nouvel An…" value={ns.label} onChange={(e) => setNs((s) => ({ ...s, label: e.target.value }))}
                    style={{ padding: "9px 12px", borderRadius: 10, border: "1.5px solid var(--c-line)", background: "var(--c-tint)", fontSize: 13, color: "var(--c-text)", outline: "none", fontFamily: "inherit" }} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <button
                  onClick={() => setNs((s) => ({ ...s, closed: !s.closed }))}
                  style={{ padding: "8px 16px", borderRadius: 999, fontSize: 12, fontWeight: 700, border: `1.5px solid ${ns.closed ? "#E05C4A" : "var(--c-line)"}`, background: ns.closed ? "#FEE2E2" : "var(--c-tint)", color: ns.closed ? "#E05C4A" : "var(--c-text-3)", cursor: "pointer" }}
                >
                  {ns.closed ? "Fermé ce jour" : "Horaires modifiés"}
                </button>
                {!ns.closed && (
                  <>
                    <TimeInput value={ns.from} onChange={(v) => setNs((s) => ({ ...s, from: v }))} />
                    <span style={{ fontSize: 13, color: "var(--c-text-4)", fontWeight: 700 }}>-</span>
                    <TimeInput value={ns.to} onChange={(v) => setNs((s) => ({ ...s, to: v }))} />
                  </>
                )}
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                <button onClick={addSpecial} style={{ padding: "10px 20px", borderRadius: 11, background: "var(--c-accent)", color: "white", fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer" }}>Ajouter</button>
                <button onClick={() => setAdding(false)} style={{ padding: "10px 16px", borderRadius: 11, background: "var(--c-tint)", color: "var(--c-text-3)", fontSize: 13, fontWeight: 600, border: "1px solid var(--c-line)", cursor: "pointer" }}>Annuler</button>
              </div>
            </div>
          )}

          {specials.length === 0 && !addingSpecial ? (
            <div style={{ textAlign: "center", padding: "2.5rem", borderRadius: 18, background: "var(--c-tint)", border: "1.5px dashed var(--c-line-2)" }}>
              <Calendar size={28} strokeWidth={1.5} style={{ color: "var(--c-text-4)", marginBottom: 8 }} />
              <p style={{ fontSize: 13, color: "var(--c-text-4)" }}>Aucun horaire exceptionnel défini</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {specials.map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", borderRadius: 16, background: "var(--c-surface)", border: "1px solid var(--c-line)", boxShadow: "var(--s-xs)" }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: s.closed ? "#FEE2E2" : "var(--c-accent-faint)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span style={{ fontSize: 16, fontWeight: 800, color: s.closed ? "#E05C4A" : "var(--c-accent)", lineHeight: 1 }}>{new Date(s.date).getDate()}</span>
                    <span style={{ fontSize: 9, fontWeight: 700, textTransform: "uppercase", color: s.closed ? "#E05C4A" : "var(--c-accent)" }}>{new Date(s.date).toLocaleDateString("fr-FR", { month: "short" })}</span>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 700, fontSize: 13, color: "var(--c-text)" }}>
                      {new Date(s.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
                      {s.label && <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 600, color: "var(--c-accent)" }}>· {s.label}</span>}
                    </p>
                    <p style={{ fontSize: 12, color: s.closed ? "#E05C4A" : "var(--c-text-3)", marginTop: 2, fontWeight: 600 }}>
                      {s.closed ? "Fermé toute la journée" : `${s.from} - ${s.to}`}
                    </p>
                  </div>
                  <button onClick={() => setSpecials((sp) => sp.filter((_, j) => j !== i))} style={{ width: 30, height: 30, borderRadius: 9, background: "#FEE2E2", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <X size={13} style={{ color: "#E05C4A" }} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
