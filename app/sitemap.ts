import type { MetadataRoute } from "next";
import { listings } from "@/lib/mock-data";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const restaurants = listings.filter((l) => l.category === "restaurants");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/restaurants`, changeFrequency: "daily", priority: 0.9 },
  ];

  const restaurantRoutes: MetadataRoute.Sitemap = restaurants.flatMap((l) => [
    { url: `${SITE_URL}/restaurants/${l.slug}`, changeFrequency: "weekly" as const, priority: 0.8 },
    { url: `${SITE_URL}/${l.slug}/menu`, changeFrequency: "weekly" as const, priority: 0.7 },
  ]);

  return [...staticRoutes, ...restaurantRoutes];
}
