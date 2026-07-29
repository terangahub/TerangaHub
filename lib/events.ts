import {
  collection, doc, getDocs, addDoc, updateDoc, deleteDoc, serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export interface EventDish { id: string; name: string; price: number; }
export interface RestoEvent {
  id: string;
  title: string;
  description: string;
  date: string;         // YYYY-MM-DD
  published: boolean;
  dishes: EventDish[];
}

const col = (rid: string) => collection(db, "restaurants", rid, "events");

/** All events for a restaurant, most recent date first. */
export async function fetchEvents(rid: string): Promise<RestoEvent[]> {
  const snap = await getDocs(col(rid));
  return snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<RestoEvent, "id">) }))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

export async function addEvent(rid: string, data: Omit<RestoEvent, "id">) {
  const ref = await addDoc(col(rid), { ...data, createdAt: serverTimestamp() });
  return ref.id;
}
export function updateEvent(rid: string, id: string, patch: Partial<Omit<RestoEvent, "id">>) {
  return updateDoc(doc(db, "restaurants", rid, "events", id), patch);
}
export function deleteEvent(rid: string, id: string) {
  return deleteDoc(doc(db, "restaurants", rid, "events", id));
}
