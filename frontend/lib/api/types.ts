export interface Envelope<T> {
  data: T;
  pagination?: { page: number; limit: number; total: number; totalPages: number };
}

export interface Page<T> {
  items: T[];
  total: number;
  totalPages: number;
}

export interface PublicUser {
  id: string;
  profile: {
    firstName: string;
    lastName: string;
    username: string;
    profileImage: string | null;
    phone?: string | null;
    bio?: string | null;
    location?: string | null;
  } | null;
}

export const fullName = (user: PublicUser) =>
  user.profile ? `${user.profile.firstName} ${user.profile.lastName}`.trim() : "Homely user";

export function toPage<T>(body: Envelope<T[]>): Page<T> {
  return {
    items: body.data,
    total: body.pagination?.total ?? body.data.length,
    totalPages: body.pagination?.totalPages ?? 1,
  };
}
