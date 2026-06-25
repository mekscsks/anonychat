import {
  collection,
  getDocs,
  doc,
  updateDoc,
  query,
  orderBy,
  getDoc,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import type { AppUser, Report } from "@/types";

export async function getAllUsers(): Promise<AppUser[]> {
  const snap = await getDocs(query(collection(db, "users"), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => ({ ...d.data(), uid: d.id } as AppUser));
}

export async function getAllReports(): Promise<(Report & { id: string })[]> {
  const snap = await getDocs(query(collection(db, "reports"), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Report & { id: string }));
}

export async function banUser(uid: string): Promise<void> {
  await updateDoc(doc(db, "users", uid), { isBanned: true, status: "offline" });
}

export async function unbanUser(uid: string): Promise<void> {
  await updateDoc(doc(db, "users", uid), { isBanned: false });
}

export async function getReportedUser(uid: string): Promise<AppUser | null> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? ({ ...snap.data(), uid: snap.id } as AppUser) : null;
}
