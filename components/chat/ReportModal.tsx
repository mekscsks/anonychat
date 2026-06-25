"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { reportUser } from "@/services/moderation";
import type { ReportReason } from "@/types";

interface ReportModalProps {
  open: boolean;
  onClose: () => void;
  reporterId: string;
  reportedUserId: string;
  chatId: string;
  onSuccess?: () => void;
}

const REASONS: { value: ReportReason; label: string }[] = [
  { value: "harassment", label: "Harassment or bullying" },
  { value: "hate_speech", label: "Hate speech" },
  { value: "spam", label: "Spam or bot" },
  { value: "explicit_content", label: "Unwanted explicit content" },
  { value: "threats", label: "Threats or violence" },
  { value: "other", label: "Other" },
];

export function ReportModal({
  open,
  onClose,
  reporterId,
  reportedUserId,
  chatId,
  onSuccess,
}: ReportModalProps) {
  const [reason, setReason] = useState<ReportReason | "">("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (!reason) return;
    setLoading(true);
    try {
      await reportUser(reporterId, reportedUserId, chatId, reason, details);
      setDone(true);
      setTimeout(() => {
        onClose();
        setDone(false);
        setReason("");
        setDetails("");
        onSuccess?.();
      }, 1500);
    } catch (err) {
      console.error("[ReportModal]", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Report User">
      {done ? (
        <div className="text-center py-4">
          <p className="text-success font-medium">Report submitted.</p>
          <p className="text-text-secondary text-sm mt-1">
            Thank you for keeping the community safe.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-text-secondary uppercase tracking-wider block mb-2">
              Reason
            </label>
            <div className="flex flex-col gap-2">
              {REASONS.map((r) => (
                <label
                  key={r.value}
                  className="flex items-center gap-3 p-3 rounded-xl border border-border hover:border-accent/40 cursor-pointer transition-colors"
                  style={{
                    background: reason === r.value ? "rgba(108,99,255,0.08)" : undefined,
                    borderColor: reason === r.value ? "rgba(108,99,255,0.4)" : undefined,
                  }}
                >
                  <input
                    type="radio"
                    name="reason"
                    value={r.value}
                    checked={reason === r.value}
                    onChange={() => setReason(r.value)}
                    className="accent-accent"
                  />
                  <span className="text-sm text-text-primary">{r.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-text-secondary uppercase tracking-wider block mb-2">
              Additional details (optional)
            </label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe what happened…"
              rows={3}
              maxLength={500}
              className="w-full bg-surface-3 border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-dim outline-none focus:border-accent/50 resize-none"
            />
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="ghost" size="sm" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={!reason || loading}
              loading={loading}
            >
              Submit Report
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
