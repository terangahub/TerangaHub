"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
import { useAuth } from "./auth-context";
import type { WeeklyHours, SpecialDay } from "./hours";

export interface RestaurantDoc {
  id: string;
  ownerId: string;
  slug: string;
  name: string;
  description?: string;
  area?: string;
  address?: string;
  city?: string;
  coordinates?: { lat: number; lng: number };
  phones?: string[];
  whatsapp?: string;
  email?: string;
  website?: string;
  socials?: { instagram?: string; facebook?: string; snapchat?: string; tiktok?: string };
  priceLevel?: number;
  avgMealPrice?: number;
  tags?: string[];
  hours?: WeeklyHours;
  specialHours?: SpecialDay[];
  status?: "draft" | "published";
  approved?: boolean;
}

interface RestaurantCtx {
  restaurant: RestaurantDoc | null;
  loading: boolean;
  refresh: () => Promise<void>;
  update: (patch: Partial<RestaurantDoc>) => Promise<void>;
}

const Ctx = createContext<RestaurantCtx | null>(null);

export function RestaurantProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth();
  const [restaurant, setRestaurant] = useState<RestaurantDoc | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const id = profile?.restaurantId;
    if (!id) { setRestaurant(null); setLoading(false); return; }
    setLoading(true);
    const snap = await getDoc(doc(db, "restaurants", id));
    setRestaurant(snap.exists() ? ({ id: snap.id, ...(snap.data() as Omit<RestaurantDoc, "id">) }) : null);
    setLoading(false);
  }, [profile?.restaurantId]);

  useEffect(() => { load(); }, [load]);

  async function update(patch: Partial<RestaurantDoc>) {
    if (!restaurant) return;
    await updateDoc(doc(db, "restaurants", restaurant.id), { ...patch, updatedAt: serverTimestamp() });
    setRestaurant((r) => (r ? { ...r, ...patch } : r));
  }

  return (
    <Ctx.Provider value={{ restaurant, loading, refresh: load, update }}>
      {children}
    </Ctx.Provider>
  );
}

export function useRestaurant() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useRestaurant must be used within <RestaurantProvider>");
  return ctx;
}
