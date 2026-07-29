import {
  collection, doc, getDocs, addDoc, updateDoc, deleteDoc,
  query, where, serverTimestamp, writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";

export interface MenuCat {
  id: string;
  name: string;
  emoji: string;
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
export async function addCategory(rid: string, data: { name: string; emoji: string; order: number }) {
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
