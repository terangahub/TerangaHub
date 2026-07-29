import type { WeeklyHours } from "./types";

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

export function priceLevelLabel(level: number): string {
  return "€".repeat(level);
}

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

  // Closed — find next opening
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
