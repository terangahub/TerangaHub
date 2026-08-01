"use client";
import { useEffect, useState } from "react";
import { Save, Check, X, Store, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useRestaurant } from "@/lib/restaurant-context";

const PRICE_LEVELS = [
  { v: 1, label: "€ · Économique" },
  { v: 2, label: "€€ · Modéré" },
  { v: 3, label: "€€€ · Élevé" },
  { v: 4, label: "€€€€ · Haut de gamme" },
];

const inp = (extra?: React.CSSProperties): React.CSSProperties => ({
  width: "100%", padding: "11px 14px", borderRadius: 12,
  border: "1.5px solid var(--c-line)", background: "var(--c-tint)",
  fontSize: 14, color: "var(--c-text)", outline: "none", fontFamily: "inherit", ...extra,
});

function Field({ label, value, onChange, placeholder, type = "text", required }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string; required?: boolean;
}) {
  return (
    <div>
      <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>
        {label} {required && <span style={{ color: "var(--c-accent)" }}>*</span>}
      </label>
      <input
        type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
        style={inp()}
        onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")}
        onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")}
      />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "var(--c-surface)", borderRadius: 20, border: "1px solid var(--c-line)", boxShadow: "var(--s-xs)", padding: "20px 22px", marginBottom: 16 }}>
      <h2 style={{ fontWeight: 800, fontSize: 15, color: "var(--c-text)", letterSpacing: "-0.01em", marginBottom: 16 }}>{title}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>{children}</div>
    </div>
  );
}

export default function ProfilePage() {
  const { restaurant, loading, update } = useRestaurant();

  const [f, setF] = useState({
    name: "", description: "", area: "", address: "",
    phones: ["", "", ""], whatsapp: "", email: "", website: "",
    instagram: "", facebook: "", snapchat: "", tiktok: "",
    priceLevel: 2, avgMealPrice: "", tags: [] as string[], status: "draft" as "draft" | "published",
  });
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);

  useEffect(() => {
    if (!restaurant) return;
    const phones = [...(restaurant.phones ?? [])];
    while (phones.length < 3) phones.push("");
    setF({
      name: restaurant.name ?? "",
      description: restaurant.description ?? "",
      area: restaurant.area ?? "",
      address: restaurant.address ?? "",
      phones: phones.slice(0, 3),
      whatsapp: restaurant.whatsapp ?? "",
      email: restaurant.email ?? "",
      website: restaurant.website ?? "",
      instagram: restaurant.socials?.instagram ?? "",
      facebook: restaurant.socials?.facebook ?? "",
      snapchat: restaurant.socials?.snapchat ?? "",
      tiktok: restaurant.socials?.tiktok ?? "",
      priceLevel: restaurant.priceLevel ?? 2,
      avgMealPrice: restaurant.avgMealPrice ? String(restaurant.avgMealPrice) : "",
      tags: restaurant.tags ?? [],
      status: restaurant.status ?? "draft",
    });
  }, [restaurant]);

  function set<K extends keyof typeof f>(k: K, v: (typeof f)[K]) { setF((s) => ({ ...s, [k]: v })); setSaved(false); }
  function setPhone(i: number, v: string) { setF((s) => { const p = [...s.phones]; p[i] = v; return { ...s, phones: p }; }); setSaved(false); }
  function addTag() {
    const t = tagInput.trim();
    if (t && !f.tags.includes(t)) set("tags", [...f.tags, t]);
    setTagInput("");
  }

  async function save() {
    setSaving(true);
    await update({
      name: f.name, description: f.description, area: f.area, address: f.address,
      phones: f.phones.filter((p) => p.trim()),
      whatsapp: f.whatsapp, email: f.email, website: f.website,
      socials: { instagram: f.instagram, facebook: f.facebook, snapchat: f.snapchat, tiktok: f.tiktok },
      priceLevel: f.priceLevel,
      avgMealPrice: f.avgMealPrice ? Number(f.avgMealPrice) : 0,
      tags: f.tags,
      status: f.status,
    });
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div style={{ minHeight: "100dvh", background: "var(--c-bg)" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(120deg, #1C1410 0%, #2D1A0A 100%)", padding: "clamp(1.5rem,3vw,2.5rem) clamp(1.25rem,4vw,2.5rem) 3.25rem", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -40, right: -30, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle, rgba(176,114,66,0.16) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 820, margin: "0 auto", position: "relative" }}>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "rgba(255,255,255,0.40)", marginBottom: 8 }}>Infos générales</p>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div>
              <h1 style={{ fontWeight: 800, fontSize: "clamp(1.5rem,3vw,2.25rem)", color: "white", letterSpacing: "-0.025em", lineHeight: 1.1 }}>La fiche de mon restaurant</h1>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.45)", marginTop: 6 }}>Ces informations sont affichées à vos clients</p>
            </div>
            <button
              onClick={save}
              disabled={saving}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: 999, fontSize: 13, fontWeight: 700, border: "none", cursor: "pointer", background: saved ? "#50C878" : "var(--c-accent)", color: "white", boxShadow: saved ? "0 4px 16px rgba(80,200,120,0.40)" : "0 4px 16px rgba(176,114,66,0.45)", transition: "all 0.3s ease" }}
            >
              {saved ? <Check size={14} /> : <Save size={14} />} {saving ? "Enregistrement…" : saved ? "Enregistré" : "Enregistrer"}
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "0 clamp(1.25rem,4vw,2.5rem)", marginTop: -24 }}>
        {loading ? (
          <div style={{ padding: "4rem", textAlign: "center", color: "var(--c-text-4)", fontWeight: 600 }}>Chargement…</div>
        ) : !restaurant ? (
          <div style={{ padding: "3rem", textAlign: "center", borderRadius: 20, background: "var(--c-surface)", border: "1px solid var(--c-line)" }}>
            <Store size={28} style={{ color: "var(--c-text-4)", marginBottom: 12 }} />
            <p style={{ fontWeight: 700, color: "var(--c-text)" }}>Aucun restaurant lié à ce compte</p>
          </div>
        ) : (
          <div className="anim-fade-up" style={{ paddingBottom: "4rem" }}>

            {/* Publication */}
            <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 20px", borderRadius: 18, background: f.status === "published" ? "var(--c-green-bg)" : "var(--c-surface)", border: `1px solid ${f.status === "published" ? "var(--c-green)" : "var(--c-line)"}`, marginBottom: 16 }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, fontSize: 14, color: "var(--c-text)" }}>{f.status === "published" ? "Fiche publiée" : "Fiche en brouillon"}</p>
                <p style={{ fontSize: 12.5, color: "var(--c-text-3)", marginTop: 2 }}>
                  {f.status === "published" ? "Visible par les clients sur Teranga Spot." : "Non visible tant qu'elle n'est pas publiée."}
                </p>
              </div>
              <button
                onClick={() => set("status", f.status === "published" ? "draft" : "published")}
                style={{ width: 52, height: 30, borderRadius: 999, flexShrink: 0, background: f.status === "published" ? "var(--c-green)" : "var(--c-line-2)", border: "none", cursor: "pointer", position: "relative", transition: "background 0.22s ease" }}
              >
                <div style={{ position: "absolute", top: 3, left: f.status === "published" ? 25 : 3, width: 24, height: 24, borderRadius: "50%", background: "white", boxShadow: "0 1px 4px rgba(0,0,0,0.2)", transition: "left 0.22s cubic-bezier(0.34,1.56,0.64,1)" }} />
              </button>
            </div>

            {/* Informations */}
            <Section title="Informations">
              <Field label="Nom du restaurant" value={f.name} onChange={(v) => set("name", v)} placeholder="Ex: Le Djembé" required />
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Description</label>
                <textarea value={f.description} onChange={(e) => set("description", e.target.value)} rows={3} placeholder="Présentez votre restaurant, l'ambiance, la cuisine…"
                  style={{ ...inp(), resize: "none" }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
                <Field label="Zone / Quartier" value={f.area} onChange={(v) => set("area", v)} placeholder="Ex: Plateau" />
                <Field label="Adresse complète" value={f.address} onChange={(v) => set("address", v)} placeholder="12 Rue Félix Faure, Dakar" />
              </div>
            </Section>

            {/* Contact */}
            <Section title="Contact">
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Téléphone(s)</label>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {f.phones.map((p, i) => (
                    <input key={i} type="tel" value={p} onChange={(e) => setPhone(i, e.target.value)} placeholder={`+221 77 000 00 0${i}`}
                      style={inp()} onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
                  ))}
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
                <Field label="WhatsApp" value={f.whatsapp} onChange={(v) => set("whatsapp", v)} placeholder="+221 77 000 00 00" />
                <Field label="Email" type="email" value={f.email} onChange={(v) => set("email", v)} placeholder="contact@monrestaurant.sn" />
              </div>
              <Field label="Site web" type="url" value={f.website} onChange={(v) => set("website", v)} placeholder="https://monrestaurant.sn" />
            </Section>

            {/* Réseaux sociaux */}
            <Section title="Réseaux sociaux">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
                <Field label="Instagram" value={f.instagram} onChange={(v) => set("instagram", v)} placeholder="@mon_restaurant" />
                <Field label="Facebook" value={f.facebook} onChange={(v) => set("facebook", v)} placeholder="MonRestaurant" />
                <Field label="Snapchat" value={f.snapchat} onChange={(v) => set("snapchat", v)} placeholder="mon.restaurant" />
                <Field label="TikTok" value={f.tiktok} onChange={(v) => set("tiktok", v)} placeholder="@monrestaurant" />
              </div>
            </Section>

            {/* Détails */}
            <Section title="Détails & caractéristiques">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Niveau de prix</label>
                  <select value={f.priceLevel} onChange={(e) => set("priceLevel", Number(e.target.value))} style={{ ...inp(), cursor: "pointer" }}>
                    {PRICE_LEVELS.map((p) => <option key={p.v} value={p.v}>{p.label}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Prix moyen / pers. (FCFA)</label>
                  <input type="number" value={f.avgMealPrice} onChange={(e) => set("avgMealPrice", e.target.value)} placeholder="4500"
                    style={inp()} onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
                </div>
              </div>

              {/* Tags */}
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "var(--c-text-3)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Services & caractéristiques</label>
                {f.tags.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 10 }}>
                    {f.tags.map((t) => (
                      <span key={t} style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", borderRadius: 999, background: "var(--c-accent-faint)", border: "1px solid var(--c-accent-subtle)", fontSize: 12.5, fontWeight: 600, color: "var(--c-accent)" }}>
                        {t}
                        <button onClick={() => set("tags", f.tags.filter((x) => x !== t))} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", padding: 0 }}>
                          <X size={12} style={{ color: "var(--c-accent)" }} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <div style={{ display: "flex", gap: 8 }}>
                  <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())} placeholder="Ex: Terrasse, Grillades, Wi-Fi… (Entrée pour ajouter)"
                    style={inp()} onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")} onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")} />
                  <button onClick={addTag} style={{ padding: "0 18px", borderRadius: 12, background: "var(--c-accent)", color: "white", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>Ajouter</button>
                </div>
              </div>
            </Section>

            {/* Public link */}
            <Link href={`/restaurants/${restaurant.slug}`} target="_blank"
              style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 600, color: "var(--c-accent)", textDecoration: "none" }}>
              <ExternalLink size={13} /> Voir ma fiche publique
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
