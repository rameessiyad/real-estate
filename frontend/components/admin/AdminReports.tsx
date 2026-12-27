"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Flag } from "lucide-react";
import { getReports, moderateListing, setReportStatus, type Report, type ReportStatus } from "@/lib/api/admin";
import { fullName } from "@/lib/api/types";
import { formatDate } from "@/lib/utils/format";
import { useAdminAction } from "@/hooks/useAdminAction";
import { useListParams } from "@/hooks/useListParams";
import { PageTitle } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog, type Confirmation } from "@/components/ui/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { QueryList } from "@/components/ui/QueryList";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Tabs } from "@/components/ui/Tabs";

const TABS = [
  { value: "", label: "All" },
  { value: "PENDING", label: "New" },
  { value: "REVIEWING", label: "Reviewing" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "REJECTED", label: "Rejected" },
];

const reasonLabel = (reason: string) => reason.charAt(0) + reason.slice(1).toLowerCase().replace(/_/g, " ");

export function AdminReports() {
  const params = useListParams();
  const action = useAdminAction();
  const [confirm, setConfirm] = useState<Confirmation | null>(null);
  const filters = { status: params.get("status") || undefined, page: params.page };
  const query = useQuery({
    queryKey: ["admin", "reports", filters],
    queryFn: () => getReports(filters),
    placeholderData: keepPreviousData,
  });

  const move = (report: Report, status: ReportStatus, label: string) => (
    <Button
      size="sm"
      variant="outline"
      disabled={action.isPending}
      onClick={() => action.mutate({ run: () => setReportStatus(report.id, status), done: "Report updated" })}
    >
      {label}
    </Button>
  );

  return (
    <>
      <PageTitle title="Reports" />
      <Tabs label="Status" tabs={TABS} value={params.get("status")} onChange={(status) => params.set({ status })} />
      <div className="mt-4">
        <QueryList
          query={{ ...query, data: query.data?.items }}
          empty={{ icon: Flag, title: "No reports", description: "Nothing to review here." }}
        >
          {(items) => (
            <ul className="space-y-3">
              {items.map((report) => (
                <li key={report.id} className="card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">{reasonLabel(report.reason)}</p>
                    <StatusBadge status={report.status} />
                  </div>
                  <details className="mt-1 text-sm">
                    <summary className="text-text-muted">
                      {report.listing?.title ?? (report.reportedUser ? fullName(report.reportedUser) : "Deleted listing")} ·{" "}
                      {formatDate(report.createdAt)}
                    </summary>
                    <div className="mt-2 space-y-1 rounded-md bg-surface-muted p-3">
                      <p className="whitespace-pre-line break-words">{report.description || "No description given."}</p>
                      <p className="text-xs text-text-muted">
                        Reported by {fullName(report.reporter)} ({report.reporter.email})
                        {report.reviewedAt && ` · reviewed ${formatDate(report.reviewedAt)}`}
                      </p>
                      {report.listing && (
                        <Link href={`/listings/${report.listing.id}`} className="font-semibold text-primary underline">
                          Open property
                        </Link>
                      )}
                    </div>
                  </details>
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
                    {report.status === "PENDING" && move(report, "REVIEWING", "Start review")}
                    {report.status !== "RESOLVED" && move(report, "RESOLVED", "Resolve")}
                    {report.status !== "REJECTED" && move(report, "REJECTED", "Reject")}
                    {report.listing && report.listing.status !== "SUSPENDED" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-danger"
                        onClick={() =>
                          setConfirm({
                            title: "Suspend listing?",
                            description: `“${report.listing!.title}” will be hidden from the public.`,
                            action: "Suspend",
                            danger: true,
                            withReason: true,
                            onConfirm: (reason) =>
                              action.mutateAsync({
                                run: () => moderateListing(report.listing!.id, "suspend", reason),
                                done: "Listing suspended",
                              }),
                          })
                        }
                      >
                        Suspend listing
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </QueryList>
      </div>
      <Pagination page={params.page} totalPages={query.data?.totalPages ?? 1} onChange={params.setPage} />
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}
