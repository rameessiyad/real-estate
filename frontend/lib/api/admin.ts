import { api } from "./client";
import type { Listing } from "./listings";
import { toPage, type Envelope, type PublicUser } from "./types";

export type AccountStatus = "ACTIVE" | "SUSPENDED" | "DELETED";
export type ReportStatus = "PENDING" | "REVIEWING" | "RESOLVED" | "REJECTED";

export interface AdminUser extends PublicUser {
  email: string;
  role: "USER" | "ADMIN";
  status: AccountStatus;
  provider: "CREDENTIALS" | "GOOGLE";
  createdAt: string;
  _count?: { listings: number; reportsAgainst?: number; reportsFiled?: number };
}

export interface AdminUserDetail extends AdminUser {
  listings: Pick<Listing, "id" | "title" | "status">[];
}

export interface AdminStats {
  userCount: number;
  listingCount: number;
  publishedCount: number;
  draftCount: number;
  suspendedCount: number;
  pendingReports: number;
  recentUsers: AdminUser[];
  recentListings: (Pick<Listing, "id" | "title" | "status" | "city"> & { updatedAt: string })[];
  recentActions: {
    id: string;
    action: string;
    targetType: string;
    reason: string | null;
    createdAt: string;
    admin: PublicUser;
  }[];
}

export interface Report {
  id: string;
  reason: string;
  description: string | null;
  status: ReportStatus;
  createdAt: string;
  reviewedAt: string | null;
  reporter: AdminUser;
  reportedUser: AdminUser | null;
  listing: Listing | null;
}

export const getStats = async () => (await api.get<Envelope<AdminStats>>("/admin/stats")).data.data;

export const getUsers = async (params: { search?: string; page: number }) =>
  toPage((await api.get<Envelope<AdminUser[]>>("/admin/users", { params: { ...params, limit: 10 } })).data);

export const getUser = async (id: string) =>
  (await api.get<Envelope<AdminUserDetail>>(`/admin/users/${id}`)).data.data;

export const setUserSuspended = async (id: string, suspended: boolean, reason?: string) => {
  await api.post(`/admin/users/${id}/${suspended ? "suspend" : "reactivate"}`, suspended ? { reason } : {});
};

export const getAllListings = async (params: { q?: string; status?: string; page: number }) =>
  toPage(
    (await api.get<Envelope<(Listing & { owner: AdminUser })[]>>("/admin/listings", { params: { ...params, limit: 10 } }))
      .data,
  );

export const moderateListing = async (id: string, action: "suspend" | "restore" | "delete", reason?: string) => {
  if (action === "delete") await api.delete(`/admin/listings/${id}`, { data: { reason } });
  else await api.post(`/admin/listings/${id}/${action}`, action === "suspend" ? { reason } : {});
};

export const getReports = async (params: { status?: string; page: number }) => {
  const { data } = await api.get<Envelope<Report[]>>("/reports", { params: { ...params, limit: 10 } });
  return toPage(data);
};

export const setReportStatus = async (id: string, status: ReportStatus) => {
  await api.patch(`/reports/${id}`, { status });
};
