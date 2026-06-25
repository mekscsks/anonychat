"use client";

import { useState, KeyboardEvent, useRef } from "react";
import { Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface MessageInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
  };

  return (
    <div className="flex items-end gap-2 p-3 border-t border-border bg-surface-1">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onInput={handleInput}
        placeholder="Type a message…"
        disabled={disabled}
        rows={1}
        className={cn(
          "flex-1 resize-none bg-surface-3 text-text-primary placeholder:text-text-dim",
          "rounded-xl px-4 py-2.5 text-sm outline-none border border-border",
          "focus:border-accent/50 transition-colors min-h-[42px] max-h-[120px]",
          "disabled:opacity-50 disabled:cursor-not-allowed"
        )}
      />
      <button
        onClick={handleSend}
        disabled={disabled || !value.trim()}
        className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
          "bg-accent text-white transition-all duration-200",
          "hover:bg-accent-dim active:scale-95",
          "disabled:opacity-40 disabled:pointer-events-none"
        )}
      >
        <Send size={16} />
      </button>
    </div>
  );
}
