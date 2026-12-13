import { collection, onSnapshot, type Unsubscribe } from "firebase/firestore";
import { db } from "./firebase";
import type { Experience } from "@/types/experience";

/**
 * `experiences` is not a collection that exists in the real backend today
 * (verified against functions/index.js, index.html, and firestore.rules) —
 * this subscribes defensively and just reports an empty list (via onError)
 * if the read is denied or the collection doesn't exist, rather than
 * fabricating placeholder data.
 */
export function subscribeExperiences(
  onData: (items: Experience[]) => void
): Unsubscribe {
  try {
    return onSnapshot(
      collection(db, "experiences"),
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Experience));
        onData(items);
      },
      () => onData([])
    );
  } catch {
    onData([]);
    return () => {};
  }
}
