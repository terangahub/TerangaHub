"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, ChevronLeft, Plus, X, Phone } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

/** Turn a Firebase auth error code into a readable French message. */
function authError(e: unknown): string {
  const code = (e as { code?: string })?.code ?? "";
  if (code.includes("email-already-in-use")) return "Cet email est déjà utilisé.";
  if (code.includes("invalid-email")) return "Adresse email invalide.";
  if (code.includes("weak-password")) return "Mot de passe trop faible (min. 6 caractères).";
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found"))
    return "Email ou mot de passe incorrect.";
  if (code.includes("popup-closed")) return "Connexion Google annulée.";
  return "Une erreur est survenue. Réessayez.";
}

/* ── Tiny input component ─────────────────────────────────── */
function Field({
  label, type = "text", placeholder, value, onChange, required = false, hint,
}: {
  label: string; type?: string; placeholder?: string;
  value: string; onChange: (v: string) => void;
  required?: boolean; hint?: string;
}) {
  const [show, setShow] = useState(false);
  const isPass = type === "password";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: "var(--c-text-3)", letterSpacing: "0.02em" }}>
        {label} {required && <span style={{ color: "var(--c-accent)" }}>*</span>}
      </label>
      <div style={{ position: "relative" }}>
        <input
          type={isPass && show ? "text" : type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "100%",
            padding: isPass ? "12px 44px 12px 14px" : "12px 14px",
            borderRadius: 12,
            border: "1.5px solid var(--c-line)",
            background: "var(--c-surface)",
            fontSize: 14,
            color: "var(--c-text)",
            outline: "none",
            transition: "border-color 0.15s ease",
            fontFamily: "inherit",
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")}
          onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")}
        />
        {isPass && (
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--c-text-4)", display: "flex", alignItems: "center" }}
          >
            {show ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        )}
      </div>
      {hint && <p style={{ fontSize: 11, color: "var(--c-text-4)" }}>{hint}</p>}
    </div>
  );
}

/* ── Submit button ────────────────────────────────────────── */
function SubmitBtn({ label, onClick }: { label: string; onClick?: () => void }) {
  return (
    <button
      type={onClick ? "button" : "submit"}
      onClick={onClick}
      style={{
        width: "100%", padding: "13px 0", borderRadius: 12,
        background: "var(--c-accent)", color: "white",
        fontSize: 15, fontWeight: 700, border: "none", cursor: "pointer",
        boxShadow: "0 4px 16px rgba(176,114,66,0.30)",
        transition: "opacity 0.15s ease, transform 0.15s ease",
      }}
      onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.opacity = "0.88")}
      onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.opacity = "1")}
      onMouseDown={(e) => ((e.currentTarget as HTMLElement).style.transform = "scale(0.98)")}
      onMouseUp={(e) => ((e.currentTarget as HTMLElement).style.transform = "scale(1)")}
    >
      {label}
    </button>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN
══════════════════════════════════════════════════════════ */
type Mode = "signin" | "restaurant-signup";

export default function AuthPage() {
  const router = useRouter();
  const { login, signupRestaurant } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [error, setError] = useState("");
  const [busy, setBusy]   = useState(false);

  /* Sign in fields */
  const [siEmail, setSiEmail]       = useState("");
  const [siPassword, setSiPassword] = useState("");

  /* Restaurant sign up */
  const [rEmail, setREmail]         = useState("");
  const [rName, setRName]           = useState("");
  const [rAddress, setRAddress]     = useState("");
  const [rPhones, setRPhones]       = useState(["", "", ""]);
  const [rInsta, setRInsta]         = useState("");
  const [rFacebook, setRFacebook]   = useState("");
  const [rSnap, setRSnap]           = useState("");
  const [rTiktok, setRTiktok]       = useState("");
  const [rWebsite, setRWebsite]     = useState("");
  const [rPassword, setRPassword]   = useState("");
  const [rConfirm, setRConfirm]     = useState("");
  const [rStep, setRStep]           = useState(1); // 2-step form

  function goToDashboard() { router.push("/dashboard"); }
  function goToHome() { router.push("/"); }

  async function handleSignin(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      const prof = await login(siEmail, siPassword);
      prof?.role === "restaurant" ? goToDashboard() : goToHome();
    } catch (err) { setError(authError(err)); } finally { setBusy(false); }
  }

  async function handleRestaurantSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (rPassword !== rConfirm) { setError("Les mots de passe ne correspondent pas."); return; }
    setBusy(true);
    try {
      await signupRestaurant({
        email: rEmail, password: rPassword, name: rName, address: rAddress,
        phones: rPhones,
        socials: { instagram: rInsta, facebook: rFacebook, snapchat: rSnap, tiktok: rTiktok, website: rWebsite },
      });
      goToDashboard();
    } catch (err) { setError(authError(err)); } finally { setBusy(false); }
  }

  const errorBanner = error ? (
    <div style={{ padding: "10px 14px", borderRadius: 12, background: "var(--c-red-bg)", border: "1px solid var(--c-red)", marginBottom: 14 }}>
      <p style={{ fontSize: 13, color: "var(--c-red)", fontWeight: 600 }}>{error}</p>
    </div>
  ) : null;

  const card: React.CSSProperties = {
    background: "var(--c-surface)",
    borderRadius: 24,
    boxShadow: "var(--s-xl)",
    padding: "2rem 2rem",
    width: "100%",
    maxWidth: 440,
    margin: "0 auto",
  };

  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem 1.25rem",
        background: `radial-gradient(ellipse 80% 60% at 20% 30%, rgba(176,114,66,0.10) 0%, transparent 55%),
                     radial-gradient(ellipse 60% 80% at 80% 70%, rgba(176,114,66,0.06) 0%, transparent 55%),
                     var(--c-bg)`,
      }}
    >
      {/* ── Back to site ──────────────────────────────── */}
      <div style={{ width: "100%", maxWidth: 440, marginBottom: 16 }}>
        <Link
          href="/"
          style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 13, color: "var(--c-text-3)", textDecoration: "none", fontWeight: 500 }}
        >
          <ChevronLeft size={15} /> Retour à l'accueil
        </Link>
      </div>

      {/* ── Logo ──────────────────────────────────────── */}
      <div style={{ marginBottom: 28, textAlign: "center" }}>
        <Link href="/" style={{ textDecoration: "none" }}>
          <span style={{ fontWeight: 800, fontSize: 26, letterSpacing: "-0.025em", color: "var(--c-text)" }}>
            Teranga<span style={{ color: "var(--c-accent)" }}>Spot</span>
          </span>
        </Link>
      </div>

      {/* ════════════════════════════════════════════════
          SIGN IN
      ════════════════════════════════════════════════ */}
      {mode === "signin" && (
        <div style={card} className="anim-scale-in">
          <h1 style={{ fontWeight: 800, fontSize: 22, color: "var(--c-text)", marginBottom: 4, letterSpacing: "-0.02em" }}>Espace restaurateur</h1>
          <p style={{ fontSize: 14, color: "var(--c-text-3)", marginBottom: 24 }}>Connectez-vous pour gérer votre établissement.</p>

          {errorBanner}

          <form onSubmit={handleSignin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Field label="Adresse email" type="email" placeholder="vous@exemple.com" value={siEmail} onChange={setSiEmail} required />
            <Field label="Mot de passe" type="password" placeholder="••••••••" value={siPassword} onChange={setSiPassword} required />

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button type="button" style={{ fontSize: 12, color: "var(--c-accent)", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>
                Mot de passe oublié ?
              </button>
            </div>

            <SubmitBtn label={busy ? "Connexion…" : "Accéder au tableau de bord →"} />
          </form>

          <p style={{ textAlign: "center", marginTop: 24, fontSize: 13, color: "var(--c-text-4)" }}>
            Votre restaurant n'est pas encore inscrit ?{" "}
            <button onClick={() => { setMode("restaurant-signup"); setRStep(1); }} style={{ color: "var(--c-accent)", fontWeight: 700, background: "none", border: "none", cursor: "pointer", fontSize: 13 }}>
              L'inscrire
            </button>
          </p>
        </div>
      )}

      {/* ════════════════════════════════════════════════
          RESTAURANT SIGN UP
      ════════════════════════════════════════════════ */}
      {mode === "restaurant-signup" && (
        <div
          style={{ ...card, maxWidth: 520 }}
          className="anim-scale-in"
        >
          {/* Header */}
          <button
            onClick={() => rStep === 1 ? setMode("signin") : setRStep(1)}
            style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "var(--c-text-3)", background: "none", border: "none", cursor: "pointer", marginBottom: 20, padding: 0, fontWeight: 500 }}
          >
            <ChevronLeft size={15} /> {rStep === 1 ? "Retour" : "Étape précédente"}
          </button>

          {/* Step indicator */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
            {[1, 2].map((s) => (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div
                  style={{
                    width: 28, height: 28, borderRadius: "50%",
                    background: s <= rStep ? "var(--c-accent)" : "var(--c-tint)",
                    color: s <= rStep ? "white" : "var(--c-text-4)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, fontWeight: 800,
                    transition: "all 0.2s ease",
                  }}
                >
                  {s}
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, color: s <= rStep ? "var(--c-text-2)" : "var(--c-text-4)" }}>
                  {s === 1 ? "Informations" : "Sécurité"}
                </span>
                {s < 2 && <div style={{ width: 24, height: 1, background: "var(--c-line)" }} />}
              </div>
            ))}
          </div>

          {rStep === 1 ? (
            /* ── Step 1: Info ─────────────────────────── */
            <form
              onSubmit={(e) => { e.preventDefault(); setRStep(2); }}
              style={{ display: "flex", flexDirection: "column", gap: 16 }}
            >
              <h1 style={{ fontWeight: 800, fontSize: 20, color: "var(--c-text)", letterSpacing: "-0.02em", marginBottom: 2 }}>
                Votre restaurant
              </h1>
              <p style={{ fontSize: 13, color: "var(--c-text-3)", marginBottom: 4 }}>
                Les informations de base de votre établissement
              </p>

              <Field label="Nom du restaurant" placeholder="Ex: Le Djembé" value={rName} onChange={setRName} required />
              <Field label="Adresse complète" placeholder="12 Rue Félix Faure, Dakar" value={rAddress} onChange={setRAddress} required />

              {/* Phone numbers */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "var(--c-text-3)" }}>
                  Numéro(s) de téléphone <span style={{ color: "var(--c-accent)" }}>*</span>
                </label>
                {rPhones.map((ph, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--c-tint)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Phone size={13} style={{ color: "var(--c-accent)" }} />
                    </div>
                    <input
                      type="tel"
                      placeholder={i === 0 ? "+221 77 000 0000 (requis)" : `+221 78 000 0000 (optionnel)`}
                      value={ph}
                      onChange={(e) => {
                        const next = [...rPhones];
                        next[i] = e.target.value;
                        setRPhones(next);
                      }}
                      required={i === 0}
                      style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: "1.5px solid var(--c-line)", background: "var(--c-surface)", fontSize: 14, color: "var(--c-text)", outline: "none", fontFamily: "inherit" }}
                      onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")}
                      onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")}
                    />
                  </div>
                ))}
              </div>

              {/* Social links */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "var(--c-text-3)" }}>
                  Réseaux sociaux <span style={{ fontSize: 11, fontWeight: 400 }}>(optionnel)</span>
                </label>
                {[
                  { key: "instagram", label: "Instagram", val: rInsta, set: setRInsta, ph: "@mon_restaurant", color: "#E1306C" },
                  { key: "facebook",  label: "Facebook",  val: rFacebook, set: setRFacebook, ph: "MonRestaurant", color: "#1877F2" },
                  { key: "snapchat",  label: "Snapchat",  val: rSnap, set: setRSnap, ph: "mon.restaurant", color: "#FFCE00" },
                  { key: "tiktok",    label: "TikTok",    val: rTiktok, set: setRTiktok, ph: "@monrestaurant", color: "#000000" },
                  { key: "website",   label: "Site web",  val: rWebsite, set: setRWebsite, ph: "https://monrestaurant.sn", color: "var(--c-accent)" },
                ].map(({ key, label, val, set, ph, color }) => (
                  <div key={key} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--c-tint)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <span style={{ fontSize: 10, fontWeight: 800, color }}>{label[0]}</span>
                    </div>
                    <input
                      type={key === "website" ? "url" : "text"}
                      placeholder={ph}
                      value={val}
                      onChange={(e) => set(e.target.value)}
                      style={{ flex: 1, padding: "10px 12px", borderRadius: 10, border: "1.5px solid var(--c-line)", background: "var(--c-surface)", fontSize: 13, color: "var(--c-text)", outline: "none", fontFamily: "inherit" }}
                      onFocus={(e) => (e.currentTarget.style.borderColor = "var(--c-accent)")}
                      onBlur={(e) => (e.currentTarget.style.borderColor = "var(--c-line)")}
                    />
                  </div>
                ))}
              </div>

              <SubmitBtn label="Continuer →" />
            </form>
          ) : (
            /* ── Step 2: Email + Password ─────────────── */
            <form
              onSubmit={handleRestaurantSignup}
              style={{ display: "flex", flexDirection: "column", gap: 16 }}
            >
              <h1 style={{ fontWeight: 800, fontSize: 20, color: "var(--c-text)", letterSpacing: "-0.02em", marginBottom: 2 }}>
                Sécurisez votre compte
              </h1>
              <p style={{ fontSize: 13, color: "var(--c-text-3)", marginBottom: 4 }}>
                Identifiants de connexion pour <strong>{rName || "votre restaurant"}</strong>
              </p>

              {errorBanner}

              <Field
                label="Adresse email"
                type="email"
                placeholder="contact@monrestaurant.sn"
                value={rEmail}
                onChange={setREmail}
                required
              />
              <Field
                label="Mot de passe"
                type="password"
                placeholder="Minimum 6 caractères"
                value={rPassword}
                onChange={setRPassword}
                required
                hint="Minimum 6 caractères"
              />
              <Field
                label="Confirmer le mot de passe"
                type="password"
                placeholder="Répétez votre mot de passe"
                value={rConfirm}
                onChange={setRConfirm}
                required
              />

              {/* Summary card */}
              <div
                style={{
                  padding: "14px 16px", borderRadius: 14,
                  background: "var(--c-accent-faint)", border: "1px solid var(--c-accent-subtle)",
                }}
              >
                <p style={{ fontSize: 12, fontWeight: 700, color: "var(--c-accent)", marginBottom: 6 }}>📋 Récapitulatif</p>
                <p style={{ fontSize: 13, color: "var(--c-text-2)", fontWeight: 600 }}>{rName}</p>
                <p style={{ fontSize: 12, color: "var(--c-text-3)", marginTop: 2 }}>{rAddress}</p>
                <p style={{ fontSize: 12, color: "var(--c-text-4)", marginTop: 2 }}>{rPhones[0]}</p>
              </div>

              <SubmitBtn label={busy ? "Création…" : "Créer mon restaurant 🎉"} />

              <p style={{ fontSize: 11, color: "var(--c-text-4)", textAlign: "center", lineHeight: 1.6 }}>
                En vous inscrivant, vous acceptez nos <span style={{ color: "var(--c-accent)", cursor: "pointer" }}>Conditions d'utilisation</span> et notre <span style={{ color: "var(--c-accent)", cursor: "pointer" }}>Politique de confidentialité</span>
              </p>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
