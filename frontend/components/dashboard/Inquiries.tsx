"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail, MessageSquare, Phone } from "lucide-react";
import { getInquiries, setInquiryStatus, type Inquiry, type InquiryStatus } from "@/lib/api/dashboard";
import { fullName } from "@/lib/api/types";
import { errorMessage, formatDate } from "@/lib/utils/format";
import { useListParams } from "@/hooks/useListParams";
import { Avatar } from "@/components/ui/Avatar";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { QueryList } from "@/components/ui/QueryList";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";
import { PageTitle } from "./DashboardShell";

export function Inquiries() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const params = useListParams();
  const box = params.get("box") === "sent" ? "sent" : "received";
  const [selected, setSelected] = useState<Inquiry | null>(null);

  const query = useQuery({
    queryKey: ["inquiries", box, params.page],
    queryFn: () => getInquiries(box, params.page),
    placeholderData: keepPreviousData,
  });
  const update = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Exclude<InquiryStatus, "PENDING"> }) => setInquiryStatus(id, status),
    onSuccess: (_, { id, status }) => setSelected((s) => (s?.id === id ? { ...s, status } : s)),
    onError: (error) => toast(errorMessage(error), "error"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["inquiries"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  function open(inquiry: Inquiry) {
    setSelected(inquiry);
    // Opening a new inquiry marks it as read.
    if (box === "received" && inquiry.status === "PENDING") update.mutate({ id: inquiry.id, status: "READ" });
  }

  const person = (inquiry: Inquiry) => (box === "received" ? inquiry.sender! : inquiry.receiver!);
  const label = (inquiry: Inquiry) => (box === "sent" && inquiry.status === "PENDING" ? "Sent" : undefined);

  return (
    <>
      <PageTitle title="Inquiries" description="Messages about properties. Replies happen by phone or email." />
      <Tabs
        label="Mailbox"
        tabs={[{ value: "received", label: "Received" }, { value: "sent", label: "Sent" }]}
        value={box}
        onChange={(value) => params.set({ box: value === "sent" ? value : undefined })}
      />
      <div className="mt-4">
        <QueryList
          query={{ ...query, data: query.data?.items }}
          empty={{
            icon: MessageSquare,
            title: box === "received" ? "No inquiries received" : "No inquiries sent",
            description: box === "received" ? "Messages about your listings appear here." : "Contact an owner from any property page.",
            action: <ButtonLink href="/listings">Browse properties</ButtonLink>,
          }}
        >
          {(items) => (
            <ul className={cn("space-y-3", query.isPlaceholderData && "opacity-60")}>
              {items.map((inquiry) => {
                const unread = box === "received" && inquiry.status === "PENDING";
                return (
                  <li key={inquiry.id}>
                    <button
                      type="button"
                      onClick={() => open(inquiry)}
                      className={cn("card flex w-full items-start gap-3 p-4 text-left hover:border-primary", unread && "border-l-4 border-l-primary")}
                    >
                      <Avatar name={fullName(person(inquiry))} src={person(inquiry).profile?.profileImage} />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center justify-between gap-2">
                          <span className={cn("truncate text-sm", unread ? "font-bold" : "font-semibold")}>{fullName(person(inquiry))}</span>
                          <StatusBadge status={inquiry.status} label={label(inquiry)} />
                        </span>
                        <span className="block truncate text-xs text-text-muted">{formatDate(inquiry.createdAt)} · {inquiry.listing.title}</span>
                        <span className="mt-1 block truncate text-sm">{inquiry.message}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </QueryList>
      </div>
      <Pagination page={params.page} totalPages={query.data?.totalPages ?? 1} onChange={params.setPage} />

      <Modal title="Inquiry" open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="font-bold">{fullName(person(selected))}</p>
              <StatusBadge status={selected.status} label={label(selected)} />
            </div>
            <Link href={`/listings/${selected.listing.id}`} className="block text-sm font-semibold text-primary underline">
              {selected.listing.title}
            </Link>
            <p className="whitespace-pre-line break-words rounded-md bg-surface-muted p-4 text-sm leading-6">{selected.message}</p>
            <p className="text-xs text-text-muted">{formatDate(selected.createdAt)}</p>
            {box === "received" ? (
              <>
                <div className="flex flex-wrap gap-2">
                  {selected.sender?.email && (
                    <ButtonLink size="sm" variant="outline" href={`mailto:${selected.sender.email}`}>
                      <Mail className="h-4 w-4" /> Email
                    </ButtonLink>
                  )}
                  {selected.phone && (
                    <ButtonLink size="sm" variant="outline" href={`tel:${selected.phone}`}>
                      <Phone className="h-4 w-4" /> {selected.phone}
                    </ButtonLink>
                  )}
                </div>
                <div className="flex justify-end gap-2 border-t border-border pt-4">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={update.isPending || selected.status === "CLOSED"}
                    onClick={() => update.mutate({ id: selected.id, status: "CLOSED" })}
                  >
                    Close inquiry
                  </Button>
                  <Button
                    size="sm"
                    disabled={update.isPending || selected.status === "RESPONDED"}
                    onClick={() => update.mutate({ id: selected.id, status: "RESPONDED" })}
                  >
                    Mark responded
                  </Button>
                </div>
              </>
            ) : (
              selected.phone && <p className="text-sm text-text-muted">You shared: {selected.phone}</p>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
