import type { Coordinates, WeeklyHours, Listing } from "./types";

export function getDistanceKm(a: Coordinates, b: Coordinates): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sin1 = Math.sin(dLat / 2);
  const sin2 = Math.sin(dLng / 2);
  const h =
    sin1 * sin1 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      sin2 *
      sin2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)}m`;
  return `${km.toFixed(1)}km`;
}

const DAYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

export function isOpenNow(hours: WeeklyHours): boolean {
  const now = new Date();
  const day = DAYS[now.getDay()];
  const dayHours = hours[day];
  if (dayHours.closed) return false;
  const current = now.getHours() * 60 + now.getMinutes();
  const [oh, om] = dayHours.open.split(":").map(Number);
  const [ch, cm] = dayHours.close.split(":").map(Number);
  const open = oh * 60 + om;
  const close = ch * 60 + cm;
  return current >= open && current < close;
}

export function getTodayHours(hours: WeeklyHours): string {
  const now = new Date();
  const day = DAYS[now.getDay()];
  const dayHours = hours[day];
  if (dayHours.closed) return "Closed today";
  return `${dayHours.open} – ${dayHours.close}`;
}

export function sortByDistance(
  listings: Listing[],
  from: Coordinates
): Listing[] {
  return [...listings].sort(
    (a, b) =>
      getDistanceKm(from, a.coordinates) - getDistanceKm(from, b.coordinates)
  );
}

export function priceLevelLabel(level: number): string {
  return "€".repeat(level);
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

export const DAKAR_CENTER: Coordinates = { lat: 14.6928, lng: -17.4467 };

export const DAY_LABELS: Record<string, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

export const DAY_LABELS_FR: Record<string, string> = {
  monday: "Lundi",
  tuesday: "Mardi",
  wednesday: "Mercredi",
  thursday: "Jeudi",
  friday: "Vendredi",
  saturday: "Samedi",
  sunday: "Dimanche",
};

/** French live status, e.g. "Ouvert · ferme à 22:30" or "Fermé · ouvre à 12:00". */
export function getLiveStatusFr(hours: WeeklyHours): { open: boolean; text: string } {
  const now = new Date();
  const idx = now.getDay(); // 0 = Sunday
  const today = DAYS[idx];
  const dh = hours[today];
  const open = isOpenNow(hours);

  if (open) return { open: true, text: `Ferme à ${dh.close}` };

  // Closed - find next opening
  if (!dh.closed) {
    const cur = now.getHours() * 60 + now.getMinutes();
    const [oh, om] = dh.open.split(":").map(Number);
    if (cur < oh * 60 + om) return { open: false, text: `Ouvre à ${dh.open}` };
  }
  // Look ahead up to 7 days for the next open day
  for (let i = 1; i <= 7; i++) {
    const d = DAYS[(idx + i) % 7];
    const nd = hours[d];
    if (!nd.closed) {
      return { open: false, text: `Ouvre ${DAY_LABELS_FR[d].toLowerCase()} à ${nd.open}` };
    }
  }
  return { open: false, text: "Fermé" };
}
