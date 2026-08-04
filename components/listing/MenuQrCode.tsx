"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "react-qr-code";
import { QrCode, X, Download } from "lucide-react";

interface Props {
  slug: string;
  restaurantName: string;
}

/**
 * Menu QR code - opens a modal with a scannable code pointing at
 * `${origin}/${slug}/menu`. Built from window.location.origin at render
 * time (not hardcoded) so it works on localhost, on a phone via the local
 * Wi-Fi IP during dev, and on the real domain once deployed.
 */
export default function MenuQrCode({ slug, restaurantName }: Props) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const svgWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setUrl(`${window.location.origin}/${slug}/menu`);
    }
  }, [slug]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function download() {
    const svg = svgWrapRef.current?.querySelector("svg");
    if (!svg) return;
    const serialized = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([serialized], { type: "image/svg+xml" });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = `${slug}-menu-qr.svg`;
    a.click();
    URL.revokeObjectURL(blobUrl);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Afficher le QR code du menu"
        title="QR code du menu"
        style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          gap: 6, width: "100%", padding: "10px 16px", borderRadius: 13,
          fontSize: 13, fontWeight: 700, cursor: "pointer",
          background: "var(--c-tint)", color: "var(--c-text-2)",
          border: "1px solid var(--c-line)",
          marginBottom: 16, transition: "background 0.15s ease",
        }}
        onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "var(--c-tint-2)")}
        onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "var(--c-tint)")}
      >
        <QrCode size={15} /> Scanner pour voir le menu
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setOpen(false)}
          className="anim-fade-in"
          style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(10,8,6,0.72)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="anim-scale-in"
            style={{
              width: "100%", maxWidth: 340, background: "var(--c-surface)",
              borderRadius: "var(--r-xl)", boxShadow: "var(--s-xl)",
              padding: "28px 24px 24px", textAlign: "center", position: "relative",
            }}
          >
            <button
              onClick={() => setOpen(false)}
              aria-label="Fermer"
              style={{ position: "absolute", top: 14, right: 14, width: 30, height: 30, borderRadius: "50%", background: "var(--c-tint)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <X size={14} style={{ color: "var(--c-text-3)" }} />
            </button>

            <p style={{ fontWeight: 700, fontSize: 15, color: "var(--c-text)", marginBottom: 2 }}>{restaurantName}</p>
            <p style={{ fontSize: 12, color: "var(--c-text-4)", marginBottom: 20 }}>Scannez pour voir le menu</p>

            <div
              ref={svgWrapRef}
              style={{ display: "inline-block", padding: 16, background: "#FFFFFF", borderRadius: 16, boxShadow: "var(--s-sm)" }}
            >
              {url && <QRCode value={url} size={180} fgColor="#1C1714" bgColor="#FFFFFF" level="M" />}
            </div>

            <p style={{ fontSize: 11, color: "var(--c-text-4)", marginTop: 16, wordBreak: "break-all" }}>{url}</p>

            <button
              onClick={download}
              className="ts-pill ts-pill-ghost"
              style={{ gap: 6, marginTop: 16, width: "100%", justifyContent: "center" }}
            >
              <Download size={13} /> Télécharger le QR code
            </button>
          </div>
        </div>
      )}
    </>
  );
}
