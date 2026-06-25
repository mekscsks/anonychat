import { Timestamp } from "firebase/firestore";

// ─── User ─────────────────────────────────────────────────────────────────────

export type UserStatus = "idle" | "waiting" | "matched" | "offline";

export interface AppUser {
  uid: string;
  alias: string;
  status: UserStatus;
  createdAt: Timestamp;
  lastSeen: Timestamp;
  isBanned: boolean;
  activeChatId: string | null;
}

// ─── Queue ────────────────────────────────────────────────────────────────────

export interface QueueEntry {
  uid: string;
  joinedAt: Timestamp;
  status: "waiting";
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

export type ChatStatus = "active" | "ended";

export interface Chat {
  id: string;
  participants: string[];
  createdAt: Timestamp;
  status: ChatStatus;
  lastMessage: string | null;
  lastMessageAt: Timestamp | null;
  endedBy: string | null;
}

// ─── Message ──────────────────────────────────────────────────────────────────

export type MessageType = "text" | "system";

export interface Message {
  id: string;
  senderId: string;
  text: string;
  createdAt: Timestamp;
  type: MessageType;
}

// ─── Report ───────────────────────────────────────────────────────────────────

export type ReportReason =
  | "harassment"
  | "hate_speech"
  | "spam"
  | "explicit_content"
  | "threats"
  | "other";

export interface Report {
  id?: string;
  reporterId: string;
  reportedUserId: string;
  chatId: string;
  reason: ReportReason;
  details: string;
  createdAt: Timestamp;
}

// ─── Block ────────────────────────────────────────────────────────────────────

export interface Block {
  id?: string;
  blockerId: string;
  blockedUserId: string;
  createdAt: Timestamp;
}

// ─── Matchmaking result ───────────────────────────────────────────────────────

export type MatchmakeResult =
  | { type: "matched"; chatId: string }
  | { type: "waiting" }
  | { type: "already_matched"; chatId: string }
  | { type: "error"; message: string };
