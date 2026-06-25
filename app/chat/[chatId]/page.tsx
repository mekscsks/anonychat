"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useAppUser } from "@/hooks/useAppUser";
import { useChat } from "@/hooks/useChat";
import { sendMessage, endChat, verifyChatAccess, getChat } from "@/services/chat";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { ChatBubble } from "@/components/chat/ChatBubble";
import { MessageInput } from "@/components/chat/MessageInput";
import { ReportModal } from "@/components/chat/ReportModal";
import { BlockModal } from "@/components/chat/BlockModal";
import { FullPageLoader } from "@/components/ui/Spinner";
import { blockUser } from "@/services/moderation";
import { getUser } from "@/services/user";
import type { AppUser } from "@/types";

export default function ChatPage() {
  const params = useParams();
  const chatId = params.chatId as string;
  const router = useRouter();

  const { user, loading: authLoading } = useAuth();
  const { appUser } = useAppUser(user?.uid);
  const { chat, messages, loading: chatLoading } = useChat(chatId);

  const [stranger, setStranger] = useState<AppUser | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const [ending, setEnding] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const prevMsgCount = useRef(0);

  // Auto-scroll on new messages
  useEffect(() => {
    if (messages.length !== prevMsgCount.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      prevMsgCount.current = messages.length;
    }
  }, [messages]);

  // Verify chat access
  useEffect(() => {
    if (!user || authLoading) return;

    verifyChatAccess(chatId, user.uid).then((result) => {
      if (result === "not_found" || result === "not_participant") {
        setAccessDenied(true);
        router.replace("/start");
      } else if (result === "ended") {
        router.replace("/ended");
      }
    });
  }, [chatId, user, authLoading, router]);

  // Redirect when chat ends (real-time)
  useEffect(() => {
    if (chat?.status === "ended" && !ending) {
      router.replace("/ended");
    }
  }, [chat?.status, ending, router]);

  // Load stranger's profile
  useEffect(() => {
    if (!chat || !user) return;
    const strangerUid = chat.participants.find((p) => p !== user.uid);
    if (!strangerUid) return;
    getUser(strangerUid).then((u) => setStranger(u));
  }, [chat, user]);

  const handleSend = async (text: string) => {
    if (!user) return;
    await sendMessage(chatId, user.uid, text);
  };

  const handleEndChat = async () => {
    if (!user || ending) return;
    setEnding(true);
    await endChat(chatId, user.uid);
    router.replace("/ended");
  };

  const handleBlockConfirm = async () => {
    if (!user) return;
    setBlockOpen(false);
    await endChat(chatId, user.uid);
    router.replace("/ended");
  };

  if (authLoading || chatLoading) {
    return <FullPageLoader message="Opening chat…" />;
  }

  if (accessDenied) {
    return <FullPageLoader message="Redirecting…" />;
  }

  const strangerAlias = stranger?.alias ?? "Stranger";

  return (
    <div className="h-screen flex flex-col bg-surface-0 max-w-2xl mx-auto border-x border-border">
      {/* Header */}
      <ChatHeader
        strangerAlias={strangerAlias}
        onEndChat={handleEndChat}
        onBlock={() => setBlockOpen(true)}
        onReport={() => setReportOpen(true)}
      />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 chat-scroll">
        {messages.length === 0 && (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-text-dim text-sm text-center">
              You're now chatting with{" "}
              <span className="text-accent font-mono">{strangerAlias}</span>.
              <br />
              Say hello!
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <ChatBubble
            key={msg.id}
            message={msg}
            isMine={msg.senderId === user?.uid}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <MessageInput
        onSend={handleSend}
        disabled={chat?.status === "ended" || ending}
      />

      {/* Modals */}
      {user && stranger && (
        <>
          <ReportModal
            open={reportOpen}
            onClose={() => setReportOpen(false)}
            reporterId={user.uid}
            reportedUserId={stranger.uid}
            chatId={chatId}
          />
          <BlockModal
            open={blockOpen}
            onClose={() => setBlockOpen(false)}
            blockerId={user.uid}
            blockedUserId={stranger.uid}
            strangerAlias={strangerAlias}
            onConfirm={handleBlockConfirm}
          />
        </>
      )}
    </div>
  );
}
