import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "./firebase";
import type { BlockRange, DateRange, Listing } from "@/types/listing";

export async function getListingById(id: string): Promise<Listing | null> {
  const snap = await getDoc(doc(db, "listings", id));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as Listing) : null;
}

export function subscribeListings(
  onData: (listings: Listing[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, "listings"), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      const listings = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Listing));
      onData(listings);
    },
    (err) => onError?.(err)
  );
}

/** Expands a YYYY-MM-DD range into every date string in it, inclusive. */
export function eachDay(startStr: string, endStr: string): string[] {
  const days: string[] = [];
  const start = new Date(startStr + "T00:00:00");
  const end = new Date(endStr + "T00:00:00");
  const cursor = new Date(start);
  while (cursor <= end) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export function subscribeBookedRanges(
  aptId: string,
  onData: (booked: Set<string>) => void
): Unsubscribe {
  return onSnapshot(collection(db, "listings", aptId, "booked_ranges"), (snap) => {
    const booked = new Set<string>();
    snap.docs.forEach((d) => {
      const { checkIn, checkOut } = d.data() as DateRange;
      if (!checkIn || !checkOut) return;
      eachDay(checkIn, checkOut).forEach((day) => booked.add(day));
    });
    onData(booked);
  });
}

export function subscribeBlocks(
  aptId: string,
  onData: (blocked: Set<string>) => void
): Unsubscribe {
  return onSnapshot(collection(db, "listings", aptId, "blocks"), (snap) => {
    const blocked = new Set<string>();
    snap.docs.forEach((d) => {
      const { startDate, endDate } = d.data() as BlockRange;
      if (!startDate || !endDate) return;
      eachDay(startDate, endDate).forEach((day) => blocked.add(day));
    });
    onData(blocked);
  });
}
