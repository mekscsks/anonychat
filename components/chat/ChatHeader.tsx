"use client";

import { PhoneOff, Flag, ShieldBan } from "lucide-react";
import { AliasTag } from "@/components/ui/AliasTag";

interface ChatHeaderProps {
  strangerAlias: string;
  onEndChat: () => void;
  onBlock: () => void;
  onReport: () => void;
}

export function ChatHeader({
  strangerAlias,
  onEndChat,
  onBlock,
  onReport,
}: ChatHeaderProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface-1 shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
          <span className="text-accent text-xs font-mono font-bold">
            {strangerAlias[0]}
          </span>
        </div>
        <div>
          <p className="text-xs text-text-dim">Chatting with</p>
          <AliasTag alias={strangerAlias} size="sm" />
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={onReport}
          title="Report"
          className="p-2 rounded-lg text-text-dim hover:text-warn hover:bg-warn/10 transition-colors"
        >
          <Flag size={16} />
        </button>
        <button
          onClick={onBlock}
          title="Block"
          className="p-2 rounded-lg text-text-dim hover:text-danger hover:bg-danger/10 transition-colors"
        >
          <ShieldBan size={16} />
        </button>
        <button
          onClick={onEndChat}
          title="End chat"
          className="ml-1 px-3 py-1.5 rounded-lg text-xs font-medium text-danger border border-danger/30 hover:bg-danger/10 transition-colors flex items-center gap-1.5"
        >
          <PhoneOff size={13} />
          End
        </button>
      </div>
    </div>
  );
}
