"use client";

import { useState, useEffect } from "react";
import { subscribeChat, subscribeMessages } from "@/services/chat";
import type { Chat, Message } from "@/types";

export function useChat(chatId: string | undefined): {
  chat: Chat | null;
  messages: Message[];
  loading: boolean;
} {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!chatId) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubChat = subscribeChat(chatId, (c) => {
      setChat(c);
      setLoading(false);
    });

    const unsubMsgs = subscribeMessages(chatId, (msgs) => {
      setMessages(msgs);
    });

    return () => {
      unsubChat();
      unsubMsgs();
    };
  }, [chatId]);

  return { chat, messages, loading };
}
