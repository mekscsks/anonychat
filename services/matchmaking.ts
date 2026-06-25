import {
  runTransaction,
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp,
  limit,
  orderBy,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import type { MatchmakeResult, QueueEntry } from "@/types";

/**
 * Get all user IDs that `uid` has blocked or been blocked by.
 */
async function getBlockedUserIds(uid: string): Promise<Set<string>> {
  const [asBlocker, asBlocked] = await Promise.all([
    getDocs(query(collection(db, "blocks"), where("blockerId", "==", uid))),
    getDocs(query(collection(db, "blocks"), where("blockedUserId", "==", uid))),
  ]);

  const ids = new Set<string>();
  asBlocker.forEach((d) => ids.add(d.data().blockedUserId as string));
  asBlocked.forEach((d) => ids.add(d.data().blockerId as string));
  return ids;
}

/**
 * Main matchmaking function.
 * Returns one of:
 *   { type: "matched", chatId }       — matched successfully
 *   { type: "already_matched", chatId } — user already has an active chat
 *   { type: "waiting" }               — queued, no match yet
 *   { type: "error", message }        — something went wrong
 */
export async function matchmake(uid: string): Promise<MatchmakeResult> {
  try {
    // 1. Check if user already has an active chat
    const userSnap = await getDocs(
      query(collection(db, "users"), where("uid", "==", uid))
    );
    if (!userSnap.empty) {
      const userData = userSnap.docs[0].data();
      if (userData.activeChatId) {
        // Verify the chat is still active
        const chatSnap = await getDocs(
          query(
            collection(db, "chats"),
            where("__name__", "==", userData.activeChatId)
          )
        );
        // Using direct doc fetch is simpler:
        const { getDoc } = await import("firebase/firestore");
        const chatDoc = await getDoc(doc(db, "chats", userData.activeChatId));
        if (chatDoc.exists() && chatDoc.data()?.status === "active") {
          return { type: "already_matched", chatId: userData.activeChatId };
        }
        // Chat ended — clear it and continue
        await import("@/services/user").then((m) =>
          m.clearActiveChatId(uid)
        );
      }
    }

    // 2. Get blocked user IDs to exclude from matching
    const blockedIds = await getBlockedUserIds(uid);

    // 3. Find a waiting user in the queue (not self, not blocked, not banned)
    const queueQuery = query(
      collection(db, "queue"),
      where("status", "==", "waiting"),
      orderBy("joinedAt", "asc"),
      limit(20) // fetch a few to filter client-side
    );
    const queueSnap = await getDocs(queueQuery);

    let candidateUid: string | null = null;

    for (const qDoc of queueSnap.docs) {
      const entry = qDoc.data() as QueueEntry;
      if (entry.uid === uid) continue; // no self-match
      if (blockedIds.has(entry.uid)) continue; // blocked

      // Check if candidate is banned
      const candidateUserSnap = await (await import("firebase/firestore")).getDoc(
        doc(db, "users", entry.uid)
      );
      if (!candidateUserSnap.exists()) continue;
      const candidateData = candidateUserSnap.data();
      if (candidateData?.isBanned) continue;
      if (candidateData?.activeChatId) continue; // already in a chat
      if (candidateData?.status !== "waiting") continue;

      candidateUid = entry.uid;
      break;
    }

    if (!candidateUid) {
      // No match found — add user to queue
      await setDoc(doc(db, "queue", uid), {
        uid,
        joinedAt: serverTimestamp(),
        status: "waiting",
      } as QueueEntry);

      // Update user status to waiting
      await (await import("@/services/user")).updateUserStatus(uid, "waiting");

      return { type: "waiting" };
    }

    // 4. Found a candidate — create chat atomically
    const chatId = doc(collection(db, "chats")).id;

    await runTransaction(db, async (tx) => {
      const candidateRef = doc(db, "users", candidateUid!);
      const currentUserRef = doc(db, "users", uid);
      const candidateQueueRef = doc(db, "queue", candidateUid!);
      const currentQueueRef = doc(db, "queue", uid);
      const chatRef = doc(db, "chats", chatId);

      // Re-read candidate state inside transaction to prevent race conditions
      const candidateSnap = await tx.get(candidateRef);
      const currentUserSnap = await tx.get(currentUserRef);

      if (!candidateSnap.exists()) throw new Error("Candidate user not found");
      const candidateData = candidateSnap.data();
      if (candidateData?.status !== "waiting" || candidateData?.activeChatId) {
        throw new Error("Candidate no longer available");
      }

      const now = Timestamp.now();

      // Create chat
      tx.set(chatRef, {
        participants: [uid, candidateUid!],
        createdAt: now,
        status: "active",
        lastMessage: null,
        lastMessageAt: null,
        endedBy: null,
      });

      // Update both users
      tx.update(currentUserRef, {
        status: "matched",
        activeChatId: chatId,
        lastSeen: now,
      });
      tx.update(candidateRef, {
        status: "matched",
        activeChatId: chatId,
        lastSeen: now,
      });

      // Remove both from queue
      tx.delete(currentQueueRef);
      tx.delete(candidateQueueRef);
    });

    return { type: "matched", chatId };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Matchmaking failed";
    console.error("[matchmake]", err);

    // If transaction failed due to race condition, fall back to waiting
    if (message === "Candidate no longer available") {
      try {
        await setDoc(doc(db, "queue", uid), {
          uid,
          joinedAt: serverTimestamp(),
          status: "waiting",
        });
        const { updateUserStatus } = await import("@/services/user");
        await updateUserStatus(uid, "waiting");
        return { type: "waiting" };
      } catch {
        // ignore
      }
    }

    return { type: "error", message };
  }
}

/**
 * Remove user from queue and set status to idle.
 */
export async function cancelMatchmaking(uid: string): Promise<void> {
  await Promise.all([
    deleteDoc(doc(db, "queue", uid)),
    (async () => {
      const { updateUserStatus } = await import("@/services/user");
      await updateUserStatus(uid, "idle");
    })(),
  ]);
}
