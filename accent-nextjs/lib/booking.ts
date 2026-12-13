import { collection, doc, getDocs, query, setDoc, where } from "firebase/firestore";
import { db, FUNCTIONS_BASE_URL } from "./firebase";
import type { BookingPayload, CreateBookingError, CreateBookingSuccess } from "@/types/booking";

const PENDING_KEY = "ah_pending_payment";

export function calcNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const inD = new Date(checkIn + "T00:00:00");
  const outD = new Date(checkOut + "T00:00:00");
  const nights = Math.round((outD.getTime() - inD.getTime()) / 86400000);
  return nights > 0 ? nights : 0;
}

/** Best-effort overlap re-check against confirmed bookings for this apartment. */
export async function hasOverlappingBooking(
  aptId: string,
  checkIn: string,
  checkOut: string
): Promise<boolean> {
  try {
    const q = query(collection(db, "bookings"), where("aptId", "==", aptId));
    const snap = await getDocs(q);
    const inD = new Date(checkIn + "T00:00:00").getTime();
    const outD = new Date(checkOut + "T00:00:00").getTime();
    return snap.docs.some((d) => {
      const b = d.data();
      if (b.status && b.status !== "confirmed") return false;
      const bIn = new Date(b.checkIn + "T00:00:00").getTime();
      const bOut = new Date(b.checkOut + "T00:00:00").getTime();
      return inD < bOut && outD > bIn;
    });
  } catch {
    // Network failure here is non-fatal — the server transaction is the real gate.
    return false;
  }
}

export function savePendingPayment(payload: BookingPayload) {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(payload));
  } catch {
    /* ignore */
  }
  // Firestore safety net in case the browser closes before finalize completes.
  setDoc(doc(collection(db, "incomplete_payments")), {
    ...payload,
    status: "payment_received",
    createdAt: new Date().toISOString(),
  }).catch(() => {});
}

export function readPendingPayment(): BookingPayload | null {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    return raw ? (JSON.parse(raw) as BookingPayload) : null;
  } catch {
    return null;
  }
}

export function clearPendingPayment() {
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch {
    /* ignore */
  }
}

export async function createBooking(
  payload: BookingPayload
): Promise<CreateBookingSuccess> {
  const res = await fetch(`${FUNCTIONS_BASE_URL}/createBooking`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as CreateBookingSuccess | CreateBookingError;
  if (!res.ok || !("success" in data)) {
    throw new Error((data as CreateBookingError).error || "Booking failed. Please try again.");
  }
  return data;
}
