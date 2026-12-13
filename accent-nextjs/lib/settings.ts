import { doc, getDoc, addDoc, collection } from "firebase/firestore";
import { db } from "./firebase";

export interface SiteConfig {
  address?: string;
  email?: string;
}

export interface HostCard {
  name?: string;
  photo?: string;
  bio?: string;
  responseTime?: string;
  [key: string]: unknown;
}

export interface MaintenanceState {
  enabled: boolean;
  message?: string;
}

export async function getSiteConfig(): Promise<SiteConfig> {
  const snap = await getDoc(doc(db, "settings", "siteConfig"));
  return snap.exists() ? (snap.data() as SiteConfig) : {};
}

export async function getHostCard(): Promise<HostCard | null> {
  const snap = await getDoc(doc(db, "settings", "hostCard"));
  return snap.exists() ? (snap.data() as HostCard) : null;
}

export async function getMaintenance(): Promise<MaintenanceState> {
  const snap = await getDoc(doc(db, "settings", "maintenance"));
  return snap.exists() ? (snap.data() as MaintenanceState) : { enabled: false };
}

export async function saveInquiry(fields: {
  name: string;
  phone: string;
  email?: string;
  checkIn?: string;
  checkOut?: string;
  apartment?: string;
  message: string;
}) {
  await addDoc(collection(db, "inquiries"), { ...fields, createdAt: new Date().toISOString() });
}

export async function saveLagosInterest(email: string) {
  await addDoc(collection(db, "lagos_interest"), { email, createdAt: new Date().toISOString() });
}

export async function incrementSiteStats(functionsBaseUrl: string) {
  try {
    await fetch(`${functionsBaseUrl}/incrementSiteStats`, { method: "POST" });
  } catch {
    /* best-effort */
  }
}

export async function logVisitor(functionsBaseUrl: string) {
  try {
    await fetch(`${functionsBaseUrl}/logVisitor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ referrer: typeof document !== "undefined" ? document.referrer : "" }),
    });
  } catch {
    /* best-effort */
  }
}
