import { api } from "./client";

export async function sendContactRequest(input: {
  listingId: string;
  message: string;
  phone?: string;
}) {
  await api.post("/contact", input);
}
