import { api } from "./client";

export async function getWishlistIds(): Promise<string[]> {
  const { data } = await api.get<{ data: { listingId: string }[] }>("/users/me/wishlist?limit=100");
  return data.data.map((item) => item.listingId);
}

export async function setWishlisted(listingId: string, saved: boolean) {
  const url = `/listings/${listingId}/wishlist`;
  await (saved ? api.post(url) : api.delete(url));
}
