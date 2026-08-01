import type { Metadata } from "next";
import { getListingsByCategory } from "@/lib/mock-data";
import CategoryPage from "@/components/layout/CategoryPage";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Restaurants à Dakar",
  description: "Découvrez les meilleurs restaurants de Dakar - menus, horaires, avis et localisation, toujours à jour.",
  alternates: { canonical: absoluteUrl("/restaurants") },
};

export default function RestaurantsPage() {
  const listings = getListingsByCategory("restaurants");
  return <CategoryPage category="restaurants" listings={listings} />;
}
