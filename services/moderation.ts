import {
  addDoc,
  collection,
  serverTimestamp,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import type { ReportReason } from "@/types";

export async function blockUser(
  blockerId: string,
  blockedUserId: string
): Promise<void> {
  // Check if already blocked to avoid duplicates
  const existing = await getDocs(
    query(
      collection(db, "blocks"),
      where("blockerId", "==", blockerId),
      where("blockedUserId", "==", blockedUserId)
    )
  );
  if (!existing.empty) return;

  await addDoc(collection(db, "blocks"), {
    blockerId,
    blockedUserId,
    createdAt: serverTimestamp(),
  });
}

export async function reportUser(
  reporterId: string,
  reportedUserId: string,
  chatId: string,
  reason: ReportReason,
  details: string
): Promise<void> {
  await addDoc(collection(db, "reports"), {
    reporterId,
    reportedUserId,
    chatId,
    reason,
    details: details.trim().slice(0, 1000),
    createdAt: serverTimestamp(),
  });
}
