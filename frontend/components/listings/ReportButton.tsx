"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Flag } from "lucide-react";
import { reportListing } from "@/lib/api/dashboard";
import { useCurrentUser } from "@/hooks/useAuth";
import { errorMessage } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";

const REASONS = [
  { value: "WRONG_INFORMATION", label: "Wrong information" },
  { value: "FAKE_LISTING", label: "Fake listing" },
  { value: "SCAM", label: "Scam" },
  { value: "SPAM", label: "Spam" },
  { value: "INAPPROPRIATE_CONTENT", label: "Inappropriate content" },
  { value: "OTHER", label: "Other" },
];

export function ReportButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const toast = useToast();
  const { data: user } = useCurrentUser();
  const [open, setOpen] = useState(false);
  const report = useMutation({
    mutationFn: reportListing,
    onSuccess: () => {
      setOpen(false);
      toast("Report sent to our moderators");
    },
  });

  return (
    <>
      <button
        type="button"
        onClick={() => (user ? setOpen(true) : router.push("/login"))}
        className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-text-muted hover:text-danger"
      >
        <Flag className="h-4 w-4" /> Report this listing
      </button>
      <Modal title="Report listing" open={open} onClose={() => setOpen(false)}>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            report.mutate({
              listingId,
              reason: String(form.get("reason")),
              description: String(form.get("description")).trim() || undefined,
            });
          }}
        >
          {report.isError && (
            <p role="alert" className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{errorMessage(report.error)}</p>
          )}
          <Select name="reason" label="Reason" options={REASONS} />
          <Textarea name="description" label="Details (optional)" maxLength={1000} rows={4} />
          <Button type="submit" fullWidth loading={report.isPending}>Send report</Button>
        </form>
      </Modal>
    </>
  );
}
