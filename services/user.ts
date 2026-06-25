import {
  doc,
  getDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  Unsubscribe,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import { generateAlias } from "@/lib/alias";
import type { AppUser, UserStatus } from "@/types";

export async function getUser(uid: string): Promise<AppUser | null> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data() as AppUser) : null;
}

export function subscribeUser(
  uid: string,
  cb: (user: AppUser | null) => void
): Unsubscribe {
  return onSnapshot(doc(db, "users", uid), (snap) => {
    cb(snap.exists() ? (snap.data() as AppUser) : null);
  });
}

export async function updateUserStatus(
  uid: string,
  status: UserStatus,
  extra?: Partial<AppUser>
): Promise<void> {
  await updateDoc(doc(db, "users", uid), {
    status,
    lastSeen: serverTimestamp(),
    ...extra,
  });
}

export async function regenerateAlias(uid: string): Promise<string> {
  const alias = generateAlias();
  await updateDoc(doc(db, "users", uid), { alias });
  return alias;
}

export async function clearActiveChatId(uid: string): Promise<void> {
  await updateDoc(doc(db, "users", uid), {
    activeChatId: null,
    status: "idle",
    lastSeen: serverTimestamp(),
  });
}
