import { getListingsByCategory } from "@/lib/mock-data";
import CategoryPage from "@/components/layout/CategoryPage";

export default function RestaurantsPage() {
  const listings = getListingsByCategory("restaurants");
  return <CategoryPage category="restaurants" listings={listings} />;
}
