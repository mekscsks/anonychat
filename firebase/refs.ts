import {
  collection,
  doc,
  CollectionReference,
  DocumentReference,
} from "firebase/firestore";
import { db } from "./config";
import type { AppUser, QueueEntry, Chat, Message, Report, Block } from "@/types";

// ─── Collection refs ──────────────────────────────────────────────────────────

export const usersCol = collection(db, "users") as CollectionReference<AppUser>;
export const queueCol = collection(db, "queue") as CollectionReference<QueueEntry>;
export const chatsCol = collection(db, "chats") as CollectionReference<Chat>;
export const reportsCol = collection(db, "reports") as CollectionReference<Report>;
export const blocksCol = collection(db, "blocks") as CollectionReference<Block>;

// ─── Document refs ────────────────────────────────────────────────────────────

export const userDoc = (uid: string): DocumentReference<AppUser> =>
  doc(usersCol, uid);

export const queueDoc = (uid: string): DocumentReference<QueueEntry> =>
  doc(queueCol, uid);

export const chatDoc = (chatId: string): DocumentReference<Chat> =>
  doc(chatsCol, chatId);

export const messagesCol = (chatId: string): CollectionReference<Message> =>
  collection(chatDoc(chatId), "messages") as CollectionReference<Message>;
