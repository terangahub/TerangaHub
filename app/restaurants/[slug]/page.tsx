import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getListingBySlug, listings } from "@/lib/mock-data";
import { buildRestaurantJsonLd, absoluteUrl } from "@/lib/seo";
import RestaurantDetailView from "@/components/listing/RestaurantDetailView";

export function generateStaticParams() {
  return listings.filter((l) => l.category === "restaurants").map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const listing = getListingBySlug(slug);
  if (!listing || listing.category !== "restaurants") return {};

  const description = listing.description.length > 155
    ? `${listing.description.slice(0, 152)}…`
    : listing.description;
  const image = listing.photos[0]?.url;

  return {
    title: listing.name,
    description,
    alternates: { canonical: absoluteUrl(`/restaurants/${listing.slug}`) },
    openGraph: {
      title: `${listing.name} - Teranga Spot`,
      description,
      url: absoluteUrl(`/restaurants/${listing.slug}`),
      type: "website",
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: listing.name,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function DetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = getListingBySlug(slug);
  if (!listing || listing.category !== "restaurants") notFound();

  const jsonLd = buildRestaurantJsonLd(listing);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <RestaurantDetailView listing={listing} />
    </>
  );
}
