"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Mail, Phone, ShieldAlert } from "lucide-react";
import type { ListingDetail } from "@/lib/api/listings";
import { sendContactRequest } from "@/lib/api/contact";
import { useCurrentUser } from "@/hooks/useAuth";
import { errorMessage, formatPrice } from "@/lib/utils/format";
import { Avatar } from "@/components/ui/Avatar";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";

export function OwnerCard({ listing }: { listing: ListingDetail }) {
  const { data: user } = useCurrentUser();
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const send = useMutation({
    mutationFn: sendContactRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inquiries"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
  const [messageError, setMessageError] = useState<string>();

  const { owner } = listing;
  const name = owner.profile
    ? `${owner.profile.firstName} ${owner.profile.lastName}`.trim()
    : "Property owner";
  const isOwner = user?.id === owner.id;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const message = String(form.get("message")).trim();
    const phone = String(form.get("phone")).trim();
    if (!message) return setMessageError("Write a short message to the owner");
    setMessageError(undefined);
    send.mutate({ listingId: listing.id, message, phone: phone || undefined });
  }

  return (
    <div className="card p-6">
      <p className="text-sm text-text-muted">{listing.listingType === "RENT" ? "Monthly rent" : "Asking price"}</p>
      <p className="mt-1 font-heading text-3xl font-semibold">{formatPrice(listing.price)}</p>

      <div className="mt-5 flex items-center gap-3 border-t border-border pt-5">
        <Avatar name={name} src={owner.profile?.profileImage} className="h-12 w-12" />
        <div className="min-w-0">
          <p className="text-xs text-text-muted">Listed by</p>
          <p className="truncate font-bold">{name}</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {isOwner ? (
          <>
            <ButtonLink href={`/dashboard/listings/${listing.id}/edit`} fullWidth>Edit listing</ButtonLink>
            <ButtonLink href={`/listings/${listing.id}/images`} variant="outline" fullWidth>Manage photos</ButtonLink>
          </>
        ) : listing.status !== "PUBLISHED" ? (
          <p className="text-sm text-text-muted">This property is no longer taking inquiries.</p>
        ) : (
          <>
            {user ? (
              <Button fullWidth size="lg" onClick={() => setOpen(true)}>
                <Mail className="h-4 w-4" /> Contact owner
              </Button>
            ) : (
              <ButtonLink href="/login" fullWidth size="lg">Log in to contact owner</ButtonLink>
            )}
            {owner.profile?.phone && (
              <a href={`tel:${owner.profile.phone}`} className="flex h-11 items-center justify-center gap-2 rounded-md border border-border-strong text-sm font-semibold hover:bg-surface-muted">
                <Phone className="h-4 w-4" /> {owner.profile.phone}
              </a>
            )}
          </>
        )}
      </div>

      <p className="mt-5 flex gap-2.5 rounded-md bg-surface-muted p-3 text-xs leading-5 text-text-muted">
        <ShieldAlert aria-hidden className="h-4 w-4 shrink-0 text-accent" />
        Never send money before viewing the property and checking ownership documents.
      </p>

      <Modal title="Contact owner" open={open} onClose={() => setOpen(false)}>
        {send.isSuccess ? (
          <div className="py-4 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
            <p className="mt-3 font-semibold">Message sent to {name}</p>
            <div className="mt-5 flex justify-center gap-3">
              <ButtonLink href="/dashboard/inquiries?box=sent" variant="outline">View sent</ButtonLink>
              <Button onClick={() => setOpen(false)}>Done</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="space-y-4">
            {send.isError && (
              <p role="alert" className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
                {errorMessage(send.error, "Couldn't send your message.")}
              </p>
            )}
            <Textarea name="message" label="Message" error={messageError} maxLength={1000} defaultValue={`Hi, I'm interested in "${listing.title}". Is it still available?`} />
            <Input name="phone" label="Your phone (optional)" type="tel" maxLength={20} defaultValue={user?.profile?.phone ?? ""} />
            <Button type="submit" fullWidth loading={send.isPending}>Send message</Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
