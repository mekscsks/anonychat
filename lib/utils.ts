import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Timestamp } from "firebase/firestore";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a Firestore Timestamp or Date for display in chat.
 */
export function formatTime(ts: Timestamp | Date | null | undefined): string {
  if (!ts) return "";
  const date = ts instanceof Timestamp ? ts.toDate() : ts;
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/**
 * Returns true if the timestamp is older than `minutes` minutes.
 */
export function isOlderThan(ts: Timestamp, minutes: number): boolean {
  const ms = ts.toDate().getTime();
  return Date.now() - ms > minutes * 60 * 1000;
}
