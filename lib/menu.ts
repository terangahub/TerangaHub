import {
  collection, doc, getDocs, addDoc, updateDoc, deleteDoc,
  query, where, serverTimestamp, writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";
import { getListingBySlug } from "./mock-data";
import { getLiveStatusFr } from "./utils";
import { getHoursStatusFr, type WeeklyHours, type SpecialDay } from "./hours";

export interface MenuCat {
  id: string;
  name: string;
  icon: string;
  order: number;
}

export interface MenuDish {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  available: boolean;
  special: boolean;
  tags?: string[];
  photoUrl?: string;
  order: number;
}

const catsCol  = (rid: string) => collection(db, "restaurants", rid, "categories");
const itemsCol = (rid: string) => collection(db, "restaurants", rid, "items");

/** Load all categories + items for a restaurant, sorted by `order`. */
export async function fetchMenu(rid: string): Promise<{ categories: MenuCat[]; items: MenuDish[] }> {
  const [cs, is] = await Promise.all([getDocs(catsCol(rid)), getDocs(itemsCol(rid))]);
  const categories = cs.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<MenuCat, "id">) }))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const items = is.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<MenuDish, "id">) }))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return { categories, items };
}

/* ── Categories ─────────────────────────────────────────────── */
export async function addCategory(rid: string, data: { name: string; icon: string; order: number }) {
  const ref = await addDoc(catsCol(rid), { ...data, createdAt: serverTimestamp() });
  return ref.id;
}
export function updateCategory(rid: string, catId: string, patch: Partial<MenuCat>) {
  return updateDoc(doc(db, "restaurants", rid, "categories", catId), patch);
}
export async function deleteCategory(rid: string, catId: string) {
  const batch = writeBatch(db);
  batch.delete(doc(db, "restaurants", rid, "categories", catId));
  const its = await getDocs(query(itemsCol(rid), where("categoryId", "==", catId)));
  its.forEach((d) => batch.delete(d.ref));
  await batch.commit();
}

/* ── Items ──────────────────────────────────────────────────── */
export async function addItem(rid: string, data: Omit<MenuDish, "id">) {
  const clean: Record<string, unknown> = { ...data };
  if (clean.photoUrl === undefined) delete clean.photoUrl; // Firestore rejects undefined
  const ref = await addDoc(itemsCol(rid), { ...clean, createdAt: serverTimestamp() });
  return ref.id;
}
export function updateItem(rid: string, itemId: string, patch: Partial<MenuDish>) {
  const clean: Record<string, unknown> = { ...patch };
  if (clean.photoUrl === undefined) delete clean.photoUrl;
  return updateDoc(doc(db, "restaurants", rid, "items", itemId), clean);
}
export function deleteItem(rid: string, itemId: string) {
  return deleteDoc(doc(db, "restaurants", rid, "items", itemId));
}

/* ── Reordering (renumbers `order` 0..n for the given ids) ──── */
export async function reorderItems(rid: string, orderedIds: string[]) {
  const batch = writeBatch(db);
  orderedIds.forEach((id, idx) => batch.update(doc(db, "restaurants", rid, "items", id), { order: idx }));
  await batch.commit();
}
export async function reorderCategories(rid: string, orderedIds: string[]) {
  const batch = writeBatch(db);
  orderedIds.forEach((id, idx) => batch.update(doc(db, "restaurants", rid, "categories", id), { order: idx }));
  await batch.commit();
}

/* ── Public: find a restaurant by slug ──────────────────────── */
export async function getRestaurantBySlug(slug: string) {
  const snap = await getDocs(query(collection(db, "restaurants"), where("slug", "==", slug)));
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...(d.data() as Record<string, unknown>) };
}

/* ── Public: resolve the full menu-page view for a slug ──────
   Tries Firestore first (real restaurants), falls back to the
   mock demo data. Shared by the menu page's render + metadata. ── */
export interface ViewDish { id: string; name: string; description: string; price: number; tags?: string[]; available: boolean; photo?: string; }
export interface ViewCat  { id: string; name: string; items: ViewDish[]; }
export interface MenuViewData {
  name: string; slug: string; area?: string;
  rating?: number; reviewCount?: number; phone?: string;
  open?: boolean; statusKnown: boolean;
  menu: ViewCat[];
}

// Firestore lookups run inside the request/render path (server component),
// so a slow/unreachable backend must not stall the response - race it
// against a short timeout and fall back to mock data if it doesn't win.
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Firestore lookup timed out")), ms);
    promise.then((v) => { clearTimeout(timer); resolve(v); }, (e) => { clearTimeout(timer); reject(e); });
  });
}

export async function resolveMenuView(slug: string): Promise<MenuViewData | null> {
  // 1) Try Firestore (real restaurants)
  try {
    const r = await withTimeout(getRestaurantBySlug(slug), 1500) as Record<string, unknown> | null;
    if (r) {
      const { categories, items } = await withTimeout(fetchMenu(r.id as string), 1500);
      const weekly = r.hours as WeeklyHours | undefined;
      const st = weekly ? getHoursStatusFr(weekly, (r.specialHours as SpecialDay[] | undefined) ?? []) : null;
      return {
        name: (r.name as string) ?? "Restaurant",
        slug,
        area: r.area as string | undefined,
        rating: r.rating as number | undefined,
        reviewCount: r.reviewCount as number | undefined,
        phone: (r.phones as string[] | undefined)?.[0],
        open: st?.open,
        statusKnown: !!st,
        menu: categories.map((c) => ({
          id: c.id, name: c.name,
          items: items.filter((i) => i.categoryId === c.id).map((i) => ({
            id: i.id, name: i.name, description: i.description, price: i.price,
            tags: i.tags, available: i.available, photo: i.photoUrl,
          })),
        })),
      };
    }
  } catch { /* ignore - fall back to mock */ }

  // 2) Fall back to mock demo restaurants
  const listing = getListingBySlug(slug);
  if (listing?.menu?.length) {
    const st = getLiveStatusFr(listing.hours);
    return {
      name: listing.name, slug: listing.slug, area: listing.area,
      rating: listing.rating, reviewCount: listing.reviewCount,
      phone: listing.contact.phone, open: st.open, statusKnown: true,
      menu: listing.menu.map((c) => ({
        id: c.id, name: c.name,
        items: c.items.map((i) => ({
          id: i.id, name: i.name, description: i.description ?? "", price: i.price,
          tags: i.tags, available: i.available !== false, photo: i.photo,
        })),
      })),
    };
  }

  return null;
}
