import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/utils";
import type { Message } from "@/types";
import { Timestamp } from "firebase/firestore";

interface ChatBubbleProps {
  message: Message;
  isMine: boolean;
}

export function ChatBubble({ message, isMine }: ChatBubbleProps) {
  if (message.type === "system") {
    return (
      <div className="flex justify-center my-2">
        <span className="text-xs text-text-dim bg-surface-3 px-3 py-1 rounded-full">
          {message.text}
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-0.5 max-w-[78%] animate-fade-in",
        isMine ? "items-end self-end" : "items-start self-start"
      )}
    >
      <div
        className={cn(
          "px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words",
          isMine
            ? "bg-accent text-white rounded-br-md"
            : "bg-surface-3 text-text-primary rounded-bl-md"
        )}
      >
        {message.text}
      </div>
      <span className="text-xs text-text-dim px-1">
        {formatTime(message.createdAt)}
      </span>
    </div>
  );
}
