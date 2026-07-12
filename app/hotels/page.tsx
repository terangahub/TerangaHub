import { getListingsByCategory } from "@/lib/mock-data";
import CategoryPage from "@/components/layout/CategoryPage";

export default function HotelsPage() {
  const listings = getListingsByCategory("hotels");
  return <CategoryPage category="hotels" listings={listings} />;
}
