import { AxiosError } from "axios";
import { PROPERTY_TYPE_OPTIONS } from "@/lib/constants/listings";

export function formatPrice(price: string | number): string {
  const num = Number(price);
  if (!Number.isFinite(num) || num <= 0) return "Price on request";

  const short = (value: number) => value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  if (num >= 10_000_000) return `₹${short(num / 10_000_000)} Cr`;
  if (num >= 100_000) return `₹${short(num / 100_000)} L`;
  return `₹${num.toLocaleString("en-IN")}`;
}

export function formatArea(area: string | number): string {
  return `${Number(area).toLocaleString("en-IN")} sq ft`;
}

export function propertyTypeLabel(value: string): string {
  return PROPERTY_TYPE_OPTIONS.find((option) => option.value === value)?.label ?? value;
}

/** The API's error message when there is one, otherwise the fallback. */
export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (error instanceof AxiosError) return error.response?.data?.message ?? fallback;
  return fallback;
}

export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
