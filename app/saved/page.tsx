"use client";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { listings, mockUser } from "@/lib/mock-data";
import ListingCard from "@/components/ui/ListingCard";
import type { Category } from "@/lib/types";

const LABELS: Record<Category, string> = {
  restaurants: "Restaurants",
  hotels: "Hôtels",
  activities: "Activités",
};

export default function SavedPage() {
  const saved = listings.filter((l) => mockUser.savedListings.includes(l.id));
  const groups = (["restaurants", "hotels", "activities"] as Category[])
    .map((c) => ({ c, items: saved.filter((l) => l.category === c) }))
    .filter((g) => g.items.length > 0);

  return (
    <div className="page-wrap page-pad" style={{ maxWidth: "900px" }}>
      {/* Header */}
      <div className="pt-8 pb-7" style={{ borderBottom: "1px solid var(--c-line)" }}>
        <p className="text-[11px] font-bold uppercase tracking-widest mb-1.5" style={{ color: "var(--c-accent)" }}>Votre sélection</p>
        <h1 className="ts-display" style={{ fontSize: "clamp(1.75rem, 4vw, 2.5rem)", color: "var(--c-text)" }}>
          Favoris
        </h1>
        <p className="text-[14px] mt-1.5" style={{ color: "var(--c-text-3)" }}>
          {saved.length} adresse{saved.length !== 1 ? "s" : ""} enregistrée{saved.length !== 1 ? "s" : ""}
        </p>
      </div>

      {saved.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5" style={{ background: "var(--c-accent-faint)" }}>
            <Heart size={28} style={{ color: "var(--c-accent)" }} />
          </div>
          <h2 className="ts-display" style={{ fontSize: 22, marginBottom: 8, color: "var(--c-text)" }}>Rien d&apos;enregistré pour l&apos;instant</h2>
          <p className="text-[14px] mb-7 max-w-xs mx-auto" style={{ color: "var(--c-text-3)" }}>
            Touchez l&apos;icône cœur sur une fiche pour l&apos;ajouter ici.
          </p>
          <Link href="/" className="ts-pill ts-pill-primary inline-flex" style={{ padding: "10px 24px" }}>
            Découvrir des adresses <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="space-y-12 py-10 pb-14">
          {groups.map(({ c, items }) => (
            <section key={c}>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-[18px] tracking-tight" style={{ color: "var(--c-text)" }}>{LABELS[c]}</h2>
                <span className="text-[12px] font-medium" style={{ color: "var(--c-text-4)" }}>{items.length}</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1.25rem" }}>
                {items.map((l) => <ListingCard key={l.id} listing={l} />)}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
