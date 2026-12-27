import { api } from "./client";

export async function getWishlistIds(): Promise<string[]> {
  const { data } = await api.get<{ data: string[] }>("/users/me/wishlist/ids");
  return data.data;
}

export async function setWishlisted(listingId: string, saved: boolean) {
  const url = `/listings/${listingId}/wishlist`;
  await (saved ? api.post(url) : api.delete(url));
}
