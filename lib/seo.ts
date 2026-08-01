import type { Listing } from "./types";

const DAY_ORDER: (keyof Listing["hours"])[] = [
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
];
const SCHEMA_DAY: Record<string, string> = {
  monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday",
  friday: "Friday", saturday: "Saturday", sunday: "Sunday",
};

export const SITE_URL = "https://www.terangaspot.sn";

export function absoluteUrl(path: string) {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildRestaurantJsonLd(listing: Listing) {
  const openingHoursSpecification = DAY_ORDER
    .filter((d) => !listing.hours[d].closed)
    .map((d) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: SCHEMA_DAY[d],
      opens: listing.hours[d].open,
      closes: listing.hours[d].close,
    }));

  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: listing.name,
    description: listing.description,
    image: listing.photos.map((p) => p.url),
    url: absoluteUrl(`/restaurants/${listing.slug}`),
    telephone: listing.contact.phone,
    priceRange: "€".repeat(listing.priceLevel),
    servesCuisine: listing.tags,
    address: {
      "@type": "PostalAddress",
      streetAddress: listing.address,
      addressLocality: listing.area,
      addressRegion: "Dakar",
      addressCountry: "SN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: listing.coordinates.lat,
      longitude: listing.coordinates.lng,
    },
    aggregateRating: listing.reviewCount > 0 ? {
      "@type": "AggregateRating",
      ratingValue: listing.rating,
      reviewCount: listing.reviewCount,
    } : undefined,
    openingHoursSpecification,
    hasMenu: absoluteUrl(`/${listing.slug}/menu`),
  };
}

export function buildMenuJsonLd(listing: Listing) {
  return {
    "@context": "https://schema.org",
    "@type": "Menu",
    name: `Menu - ${listing.name}`,
    url: absoluteUrl(`/${listing.slug}/menu`),
    hasMenuSection: (listing.menu ?? []).map((cat) => ({
      "@type": "MenuSection",
      name: cat.name,
      hasMenuItem: cat.items.map((item) => ({
        "@type": "MenuItem",
        name: item.name,
        description: item.description,
        offers: {
          "@type": "Offer",
          price: item.price,
          priceCurrency: "XOF",
          availability: item.available === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
        },
      })),
    })),
  };
}
