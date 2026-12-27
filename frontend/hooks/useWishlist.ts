import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getWishlistIds, setWishlisted } from "@/lib/api/wishlist";
import { useCurrentUser } from "./useAuth";
import { useToast } from "@/components/ui/Toast";
import { errorMessage } from "@/lib/utils/format";

/** Saved state for one listing, backed by the wishlist API. */
export function useWishlist(listingId: string) {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data: user } = useCurrentUser();
  const queryKey = ["wishlist", user?.id, "ids"];

  const { data: ids, isLoading } = useQuery({ queryKey, queryFn: getWishlistIds, enabled: !!user });
  const saved = !!user && !!ids?.includes(listingId);

  const mutation = useMutation({
    mutationFn: (next: boolean) => setWishlisted(listingId, next),
    // Optimistic: every card and page showing this listing updates at once.
    onMutate: async (next) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<string[]>(queryKey, (old = []) =>
        next ? [...old, listingId] : old.filter((id) => id !== listingId),
      );
    },
    onSuccess: (_, next) => toast(next ? "Saved to your wishlist" : "Removed from your wishlist"),
    onError: (error) => toast(errorMessage(error, "Couldn't update your wishlist."), "error"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  return {
    saved,
    pending: mutation.isPending || isLoading,
    toggle: () => (user ? mutation.mutate(!saved) : router.push("/login")),
  };
}
