import { getListingsByCategory } from "@/lib/mock-data";
import CategoryPage from "@/components/layout/CategoryPage";

export default function ActivitiesPage() {
  const listings = getListingsByCategory("activities");
  return <CategoryPage category="activities" listings={listings} />;
}
