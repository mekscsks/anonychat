"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { blockUser } from "@/services/moderation";
import { AliasTag } from "@/components/ui/AliasTag";

interface BlockModalProps {
  open: boolean;
  onClose: () => void;
  blockerId: string;
  blockedUserId: string;
  strangerAlias: string;
  onConfirm: () => void;
}

export function BlockModal({
  open,
  onClose,
  blockerId,
  blockedUserId,
  strangerAlias,
  onConfirm,
}: BlockModalProps) {
  const [loading, setLoading] = useState(false);

  const handleBlock = async () => {
    setLoading(true);
    try {
      await blockUser(blockerId, blockedUserId);
      onConfirm();
    } catch (err) {
      console.error("[BlockModal]", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Block User">
      <div className="flex flex-col gap-4">
        <p className="text-sm text-text-secondary">
          Block <AliasTag alias={strangerAlias} size="sm" className="inline-flex" />?
          You won't be matched with them again. This will also end the current chat.
        </p>

        <div className="flex gap-2 justify-end">
          <Button variant="ghost" size="sm" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={handleBlock}
            loading={loading}
          >
            Block & End Chat
          </Button>
        </div>
      </div>
    </Modal>
  );
}
