import type { Metadata } from "next";
import { UtensilsCrossed } from "lucide-react";
import { resolveMenuView } from "@/lib/menu";
import { getListingBySlug } from "@/lib/mock-data";
import { buildMenuJsonLd, absoluteUrl } from "@/lib/seo";
import MenuView from "@/components/listing/MenuView";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const view = await resolveMenuView(slug);
  if (!view) return {};

  const description = `La carte de ${view.name} - ${view.menu.reduce((n, c) => n + c.items.length, 0)} plats, prix et disponibilité à jour.`;

  return {
    title: `Menu - ${view.name}`,
    description,
    alternates: { canonical: absoluteUrl(`/${slug}/menu`) },
    openGraph: {
      title: `Menu - ${view.name} - Teranga Spot`,
      description,
      url: absoluteUrl(`/${slug}/menu`),
      type: "website",
    },
  };
}

export default async function FullMenuPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const view = await resolveMenuView(slug);

  if (!view) {
    return (
      <div style={{ maxWidth: 1040, margin: "0 auto", padding: "5rem 2rem", textAlign: "center" }}>
        <UtensilsCrossed size={36} strokeWidth={1.5} style={{ color: "var(--c-text-4)", marginBottom: 12 }} aria-hidden />
        <p style={{ fontWeight: 800, fontSize: 20, color: "var(--c-text)", marginBottom: 6 }}>Menu introuvable</p>
        <p style={{ fontSize: 14, color: "var(--c-text-3)" }}>Ce restaurant n&apos;existe pas ou n&apos;a pas encore de carte.</p>
      </div>
    );
  }

  // JSON-LD only makes sense once we have a real menu with dishes.
  const listing = getListingBySlug(slug);
  const jsonLd = listing?.menu?.length ? buildMenuJsonLd(listing) : null;

  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />}
      <MenuView view={view} />
    </>
  );
}
