"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye, EyeOff, ChevronLeft, Plus, X, Phone,
  Store, User, ChevronRight,
} from "lucide-react";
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

/* ── Google button ────────────────────────────────────────── */
function GoogleBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      type="button"
      style={{
        width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
        padding: "12px 0", borderRadius: 12,
        background: "var(--c-surface)", border: "1.5px solid var(--c-line)",
        fontSize: 14, fontWeight: 600, color: "var(--c-text-2)",
        cursor: "pointer", transition: "background 0.15s ease",
      }}
      onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "var(--c-tint)")}
      onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "var(--c-surface)")}
    >
      <svg width={18} height={18} viewBox="0 0 24 24">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
      </svg>
      {label}
    </button>
  );
}

/* ── Divider OR ───────────────────────────────────────────── */
function OrDivider() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ flex: 1, height: 1, background: "var(--c-line)" }} />
      <span style={{ fontSize: 12, color: "var(--c-text-4)", fontWeight: 500 }}>ou</span>
      <div style={{ flex: 1, height: 1, background: "var(--c-line)" }} />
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
type Mode = "signin" | "signup" | "restaurant-signup";
type SigninTab = "user" | "restaurant";

export default function AuthPage() {
  const router = useRouter();
  const { login, loginWithGoogle, signupRestaurant } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [signinTab, setSigninTab] = useState<SigninTab>("user");
  const [error, setError] = useState("");
  const [busy, setBusy]   = useState(false);

  /* Sign in fields */
  const [siEmail, setSiEmail]       = useState("");
  const [siPassword, setSiPassword] = useState("");

  /* Sign up fields */
  const [suName, setSuName]         = useState("");
  const [suEmail, setSuEmail]       = useState("");
  const [suPassword, setSuPassword] = useState("");
  const [suConfirm, setSuConfirm]   = useState("");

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

  async function handleGoogle() {
    setError(""); setBusy(true);
    try {
      const prof = await loginWithGoogle();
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
          <h1 style={{ fontWeight: 800, fontSize: 22, color: "var(--c-text)", marginBottom: 4, letterSpacing: "-0.02em" }}>Connexion</h1>
          <p style={{ fontSize: 14, color: "var(--c-text-3)", marginBottom: 24 }}>Bon retour sur Teranga Spot 👋</p>

          {/* User / Restaurant toggle */}
          <div
            style={{
              display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6,
              padding: 5, borderRadius: 14, background: "var(--c-tint)",
              border: "1px solid var(--c-line)", marginBottom: 24,
            }}
          >
            {([
              { key: "user",       label: "Visiteur",    icon: User  },
              { key: "restaurant", label: "Restaurant", icon: Store },
            ] as const).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setSigninTab(key)}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                  padding: "9px 0", borderRadius: 10,
                  background: signinTab === key ? "var(--c-surface)" : "transparent",
                  border: "none", cursor: "pointer",
                  fontSize: 13, fontWeight: 700,
                  color: signinTab === key ? "var(--c-accent)" : "var(--c-text-4)",
                  boxShadow: signinTab === key ? "var(--s-xs)" : "none",
                  transition: "all 0.18s ease",
                }}
              >
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>

          {errorBanner}

          <form onSubmit={handleSignin} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Field label="Adresse email" type="email" placeholder="vous@exemple.com" value={siEmail} onChange={setSiEmail} required />
            <Field label="Mot de passe" type="password" placeholder="••••••••" value={siPassword} onChange={setSiPassword} required />

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button type="button" style={{ fontSize: 12, color: "var(--c-accent)", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>
                Mot de passe oublié ?
              </button>
            </div>

            <SubmitBtn label={busy ? "Connexion…" : signinTab === "restaurant" ? "Accéder au tableau de bord →" : "Se connecter"} />
          </form>

          <div style={{ margin: "20px 0" }}><OrDivider /></div>

          <GoogleBtn label="Continuer avec Google" onClick={handleGoogle} />

          <p style={{ textAlign: "center", marginTop: 24, fontSize: 13, color: "var(--c-text-4)" }}>
            Pas encore de compte ?{" "}
            <button onClick={() => setMode("signup")} style={{ color: "var(--c-accent)", fontWeight: 700, background: "none", border: "none", cursor: "pointer", fontSize: 13 }}>
              S'inscrire
            </button>
          </p>
        </div>
      )}

      {/* ════════════════════════════════════════════════
          SIGN UP — choose type
      ════════════════════════════════════════════════ */}
      {mode === "signup" && (
        <div style={card} className="anim-scale-in">
          <button
            onClick={() => setMode("signin")}
            style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "var(--c-text-3)", background: "none", border: "none", cursor: "pointer", marginBottom: 20, padding: 0, fontWeight: 500 }}
          >
            <ChevronLeft size={15} /> Connexion
          </button>

          <h1 style={{ fontWeight: 800, fontSize: 22, color: "var(--c-text)", marginBottom: 4, letterSpacing: "-0.02em" }}>Créer un compte</h1>
          <p style={{ fontSize: 14, color: "var(--c-text-3)", marginBottom: 28 }}>Rejoignez la communauté Teranga Spot</p>

          {/* Type selection cards */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
            <button
              onClick={goToHome}
              style={{
                display: "flex", alignItems: "center", gap: 14, padding: "16px 18px",
                borderRadius: 16, border: "2px solid var(--c-line)", background: "var(--c-surface)",
                cursor: "pointer", textAlign: "left", transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--c-accent)";
                (e.currentTarget as HTMLElement).style.background = "var(--c-accent-faint)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--c-line)";
                (e.currentTarget as HTMLElement).style.background = "var(--c-surface)";
              }}
            >
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "var(--c-tint)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <User size={22} style={{ color: "var(--c-accent)" }} />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, fontSize: 15, color: "var(--c-text)", marginBottom: 2 }}>Je suis un visiteur</p>
                <p style={{ fontSize: 12, color: "var(--c-text-4)" }}>Découvrez les meilleurs endroits à Dakar</p>
              </div>
              <ChevronRight size={16} style={{ color: "var(--c-text-4)", flexShrink: 0 }} />
            </button>

            <button
              onClick={() => { setMode("restaurant-signup"); setRStep(1); }}
              style={{
                display: "flex", alignItems: "center", gap: 14, padding: "16px 18px",
                borderRadius: 16, border: "2px solid var(--c-line)", background: "var(--c-surface)",
                cursor: "pointer", textAlign: "left", transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--c-accent)";
                (e.currentTarget as HTMLElement).style.background = "var(--c-accent-faint)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "var(--c-line)";
                (e.currentTarget as HTMLElement).style.background = "var(--c-surface)";
              }}
            >
              <div style={{ width: 44, height: 44, borderRadius: 12, background: "#FFF3E0", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Store size={22} style={{ color: "var(--c-accent)" }} />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, fontSize: 15, color: "var(--c-text)", marginBottom: 2 }}>J'inscris mon restaurant</p>
                <p style={{ fontSize: 12, color: "var(--c-text-4)" }}>Gérez votre menu, photos et horaires</p>
              </div>
              <ChevronRight size={16} style={{ color: "var(--c-text-4)", flexShrink: 0 }} />
            </button>
          </div>

          <div style={{ marginBottom: 20 }}><OrDivider /></div>
          <GoogleBtn label="Continuer avec Google" onClick={handleGoogle} />

          <p style={{ textAlign: "center", marginTop: 22, fontSize: 13, color: "var(--c-text-4)" }}>
            Déjà un compte ?{" "}
            <button onClick={() => setMode("signin")} style={{ color: "var(--c-accent)", fontWeight: 700, background: "none", border: "none", cursor: "pointer", fontSize: 13 }}>
              Se connecter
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
            onClick={() => rStep === 1 ? setMode("signup") : setRStep(1)}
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
