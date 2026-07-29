export type DayKey = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

export interface DayConfig {
  open: boolean;
  from: string;
  to: string;
  breakEnabled: boolean;
  breakFrom: string;
  breakTo: string;
}

export type WeeklyHours = Record<DayKey, DayConfig>;

export interface SpecialDay {
  date: string;   // YYYY-MM-DD
  label: string;
  closed: boolean;
  from: string;
  to: string;
}

export const DAY_KEYS: DayKey[] = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

export const DAY_LABELS_FR: Record<DayKey, string> = {
  monday: "Lundi", tuesday: "Mardi", wednesday: "Mercredi", thursday: "Jeudi",
  friday: "Vendredi", saturday: "Samedi", sunday: "Dimanche",
};

export const DEFAULT_HOURS: WeeklyHours = {
  monday:    { open: true, from: "12:00", to: "22:30", breakEnabled: false, breakFrom: "15:00", breakTo: "18:00" },
  tuesday:   { open: true, from: "12:00", to: "22:30", breakEnabled: false, breakFrom: "15:00", breakTo: "18:00" },
  wednesday: { open: true, from: "12:00", to: "22:30", breakEnabled: false, breakFrom: "15:00", breakTo: "18:00" },
  thursday:  { open: true, from: "12:00", to: "22:30", breakEnabled: false, breakFrom: "15:00", breakTo: "18:00" },
  friday:    { open: true, from: "12:00", to: "23:00", breakEnabled: false, breakFrom: "15:00", breakTo: "18:00" },
  saturday:  { open: true, from: "11:00", to: "23:00", breakEnabled: false, breakFrom: "15:00", breakTo: "18:00" },
  sunday:    { open: true, from: "11:00", to: "21:00", breakEnabled: false, breakFrom: "15:00", breakTo: "18:00" },
};

// getDay(): 0 = Sunday
const BY_INDEX: DayKey[] = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

function toMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}
function ymd(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Live open/closed status in French, from the Firestore weekly hours (+ optional
 * special days). Handles a mid-day break and finds the next opening when closed.
 */
export function getHoursStatusFr(hours: WeeklyHours, specials: SpecialDay[] = []): { open: boolean; text: string } {
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const todayStr = ymd(now);

  // Special day override for today?
  const special = specials.find((s) => s.date === todayStr);
  if (special) {
    if (special.closed) return { open: false, text: nextOpening(hours, specials, now) };
    const from = toMin(special.from), to = toMin(special.to);
    if (cur >= from && cur < to) return { open: true, text: `Ferme à ${special.to}` };
    if (cur < from) return { open: false, text: `Ouvre à ${special.from}` };
    return { open: false, text: nextOpening(hours, specials, now) };
  }

  const day = hours[BY_INDEX[now.getDay()]];
  if (!day || !day.open) return { open: false, text: nextOpening(hours, specials, now) };

  const from = toMin(day.from), to = toMin(day.to);
  if (cur < from) return { open: false, text: `Ouvre à ${day.from}` };
  if (cur >= to)  return { open: false, text: nextOpening(hours, specials, now) };

  // Within a break?
  if (day.breakEnabled) {
    const bf = toMin(day.breakFrom), bt = toMin(day.breakTo);
    if (cur >= bf && cur < bt) return { open: false, text: `Reprend à ${day.breakTo}` };
  }
  return { open: true, text: `Ferme à ${day.to}` };
}

function nextOpening(hours: WeeklyHours, specials: SpecialDay[], from: Date): string {
  for (let i = 1; i <= 7; i++) {
    const d = new Date(from);
    d.setDate(from.getDate() + i);
    const special = specials.find((s) => s.date === ymd(d));
    if (special) {
      if (special.closed) continue;
      return `Ouvre ${i === 1 ? "demain" : DAY_LABELS_FR[BY_INDEX[d.getDay()]].toLowerCase()} à ${special.from}`;
    }
    const day = hours[BY_INDEX[d.getDay()]];
    if (day?.open) {
      return `Ouvre ${i === 1 ? "demain" : DAY_LABELS_FR[BY_INDEX[d.getDay()]].toLowerCase()} à ${day.from}`;
    }
  }
  return "Fermé";
}
