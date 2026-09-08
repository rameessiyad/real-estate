import { api } from "./client";
import type { ProfileValues } from "@/lib/validation/profile";

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function updateProfile(values: ProfileValues) {
  const { data } = await api.patch<ApiEnvelope<unknown>>("/users/me", values);
  return data.data;
}
