import { api } from "./client";
import type { Listing, ListingStatus } from "./listings";
import { toPage, type Envelope, type PublicUser } from "./types";

export type InquiryStatus = "PENDING" | "READ" | "RESPONDED" | "CLOSED";

export interface Inquiry {
  id: string;
  message: string;
  phone: string | null;
  status: InquiryStatus;
  createdAt: string;
  listing: Pick<Listing, "id" | "title" | "city" | "price" | "listingType" | "status" | "images">;
  sender?: PublicUser & { email: string };
  receiver?: PublicUser;
}

export interface DashboardSummary {
  listings: Partial<Record<ListingStatus, number>>;
  savedCount: number;
  newInquiries: number;
  receivedCount: number;
  sentCount: number;
  unreadNotifications: number;
  recentListings: Listing[];
  recentInquiries: {
    id: string;
    message: string;
    status: InquiryStatus;
    createdAt: string;
    sender: PublicUser;
    listing: { id: string; title: string };
  }[];
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export const getDashboard = async () =>
  (await api.get<Envelope<DashboardSummary>>("/users/me/dashboard")).data.data;

export const getMyListings = async (params: { q?: string; status?: string; page: number }) =>
  toPage((await api.get<Envelope<Listing[]>>("/listings/mine", { params: { ...params, limit: 10 } })).data);

export const setListingStatus = async (id: string, status: ListingStatus) => {
  await api.patch(`/listings/${id}/status`, { status });
};

export const deleteListing = async (id: string) => {
  await api.delete(`/listings/${id}`);
};

export const getInquiries = async (box: "received" | "sent", page: number) =>
  toPage((await api.get<Envelope<Inquiry[]>>(`/contact/${box}`, { params: { page, limit: 10 } })).data);

export const setInquiryStatus = async (id: string, status: Exclude<InquiryStatus, "PENDING">) => {
  await api.patch(`/contact/${id}`, { status });
};

export async function getNotifications(page: number, limit: number) {
  const { data } = await api.get<Envelope<{ items: Notification[]; unread: number }>>("/notifications", {
    params: { page, limit },
  });
  return { ...data.data, totalPages: data.pagination?.totalPages ?? 1 };
}

export const readNotification = async (id: string) => {
  await api.patch(`/notifications/${id}/read`);
};

export const readAllNotifications = async () => {
  await api.post("/notifications/read-all");
};

export const getSavedListings = async (page: number) => {
  const body = (
    await api.get<Envelope<{ listingId: string; listing: Listing }[]>>("/users/me/wishlist", {
      params: { page, limit: 9 },
    })
  ).data;
  return toPage({ ...body, data: body.data.map((item) => item.listing) });
};

export const changePassword = async (values: { currentPassword: string; newPassword: string }) => {
  await api.post("/auth/change-password", values);
};

export const reportListing = async (input: { listingId: string; reason: string; description?: string }) => {
  await api.post("/reports", input);
};
