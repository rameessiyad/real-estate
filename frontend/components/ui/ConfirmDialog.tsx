"use client";

import { useState } from "react";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { Textarea } from "./Textarea";

export interface Confirmation {
  title: string;
  description: string;
  action: string;
  danger?: boolean;
  /** Ask for an optional moderation reason. */
  withReason?: boolean;
  onConfirm: (reason?: string) => Promise<unknown>;
}

/** Renders when `request` is set; stays open (with a spinner) until it resolves. */
export function ConfirmDialog({ request, onClose }: { request: Confirmation | null; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");

  const close = () => {
    setReason("");
    onClose();
  };

  async function confirm() {
    if (!request) return;
    setBusy(true);
    try {
      await request.onConfirm(reason.trim() || undefined);
      close();
    } catch {
      // The mutation reports its own error; keep the dialog open.
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={!!request} onClose={close} title={request?.title ?? ""}>
      <p className="text-sm leading-6 text-text-muted">{request?.description}</p>
      {request?.withReason && (
        <div className="mt-4">
          <Textarea label="Reason (optional)" rows={3} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
      )}
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={close} disabled={busy}>Cancel</Button>
        <Button
          loading={busy}
          onClick={confirm}
          className={request?.danger ? "bg-danger text-white hover:bg-danger hover:opacity-90 dark:text-black" : undefined}
        >
          {request?.action}
        </Button>
      </div>
    </Modal>
  );
}
