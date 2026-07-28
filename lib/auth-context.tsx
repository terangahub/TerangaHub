"use client";
import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider,
  signOut, type User,
} from "firebase/auth";
import { doc, getDoc, setDoc, addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

export type Role = "restaurant" | "visitor" | "admin";

export interface Profile {
  role: Role;
  restaurantId?: string;
  email?: string;
}

interface RestaurantSignup {
  email: string;
  password: string;
  name: string;
  address: string;
  phones: string[];
  socials: { instagram?: string; facebook?: string; snapchat?: string; tiktok?: string; website?: string };
}

interface AuthCtx {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signupRestaurant: (data: RestaurantSignup) => Promise<void>;
  login: (email: string, password: string) => Promise<Profile | null>;
  loginWithGoogle: () => Promise<Profile | null>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

function slugify(name: string) {
  const base = name
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "") // strip accents
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base}-${Math.random().toString(36).slice(2, 6)}`;
}

async function fetchProfile(uid: string): Promise<Profile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data() as Profile) : null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]       = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setProfile(u ? await fetchProfile(u.uid) : null);
      setLoading(false);
    });
    return unsub;
  }, []);

  async function signupRestaurant(data: RestaurantSignup) {
    const cred = await createUserWithEmailAndPassword(auth, data.email, data.password);
    const uid = cred.user.uid;

    // Create the restaurant document
    const restaurantRef = await addDoc(collection(db, "restaurants"), {
      ownerId: uid,
      slug: slugify(data.name),
      name: data.name,
      address: data.address,
      phones: data.phones.filter((p) => p.trim()),
      socials: data.socials,
      description: "",
      area: "",
      status: "draft",
      approved: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Link the user profile
    const prof: Profile = { role: "restaurant", restaurantId: restaurantRef.id, email: data.email };
    await setDoc(doc(db, "users", uid), { ...prof, createdAt: serverTimestamp() });
    setProfile(prof);
  }

  async function login(email: string, password: string) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const prof = await fetchProfile(cred.user.uid);
    setProfile(prof);
    return prof;
  }

  async function loginWithGoogle() {
    const cred = await signInWithPopup(auth, new GoogleAuthProvider());
    let prof = await fetchProfile(cred.user.uid);
    if (!prof) {
      // First Google sign-in → create a visitor profile
      prof = { role: "visitor", email: cred.user.email ?? undefined };
      await setDoc(doc(db, "users", cred.user.uid), { ...prof, createdAt: serverTimestamp() });
    }
    setProfile(prof);
    return prof;
  }

  async function logout() {
    await signOut(auth);
    setProfile(null);
  }

  return (
    <Ctx.Provider value={{ user, profile, loading, signupRestaurant, login, loginWithGoogle, logout }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
