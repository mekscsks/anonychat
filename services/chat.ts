import {
  addDoc,
  updateDoc,
  getDoc,
  doc,
  collection,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  Unsubscribe,
  limit,
} from "firebase/firestore";
import { db } from "@/firebase/config";
import type { Chat, Message } from "@/types";

export async function getChat(chatId: string): Promise<Chat | null> {
  const snap = await getDoc(doc(db, "chats", chatId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Chat;
}

export function subscribeChat(
  chatId: string,
  cb: (chat: Chat | null) => void
): Unsubscribe {
  return onSnapshot(doc(db, "chats", chatId), (snap) => {
    if (!snap.exists()) return cb(null);
    cb({ id: snap.id, ...snap.data() } as Chat);
  });
}

export function subscribeMessages(
  chatId: string,
  cb: (messages: Message[]) => void
): Unsubscribe {
  const q = query(
    collection(db, "chats", chatId, "messages"),
    orderBy("createdAt", "asc"),
    limit(200)
  );
  return onSnapshot(q, (snap) => {
    const msgs: Message[] = snap.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as Message[];
    cb(msgs);
  });
}

export async function sendMessage(
  chatId: string,
  senderId: string,
  text: string
): Promise<void> {
  const trimmed = text.trim();
  if (!trimmed) return;

  const now = serverTimestamp();

  await Promise.all([
    addDoc(collection(db, "chats", chatId, "messages"), {
      senderId,
      text: trimmed,
      createdAt: now,
      type: "text",
    }),
    updateDoc(doc(db, "chats", chatId), {
      lastMessage: trimmed.slice(0, 100),
      lastMessageAt: now,
    }),
  ]);
}

export async function endChat(
  chatId: string,
  endedByUid: string
): Promise<void> {
  const chatSnap = await getDoc(doc(db, "chats", chatId));
  if (!chatSnap.exists()) return;

  const chatData = chatSnap.data() as Chat;
  const participants: string[] = chatData.participants ?? [];

  const now = Timestamp.now();

  // Mark chat as ended
  await updateDoc(doc(db, "chats", chatId), {
    status: "ended",
    endedBy: endedByUid,
  });

  // Clear activeChatId for both participants
  const { clearActiveChatId } = await import("@/services/user");
  await Promise.all(participants.map((uid) => clearActiveChatId(uid)));
}

/**
 * Verify the current user is a participant of the chat and the chat is active.
 */
export async function verifyChatAccess(
  chatId: string,
  uid: string
): Promise<"active" | "ended" | "not_participant" | "not_found"> {
  const snap = await getDoc(doc(db, "chats", chatId));
  if (!snap.exists()) return "not_found";
  const data = snap.data() as Chat;
  if (!data.participants.includes(uid)) return "not_participant";
  if (data.status === "ended") return "ended";
  return "active";
}
