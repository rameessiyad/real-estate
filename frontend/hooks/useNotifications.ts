import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getNotifications, readAllNotifications, readNotification } from "@/lib/api/dashboard";
import { useCurrentUser } from "./useAuth";
import { useToast } from "@/components/ui/Toast";

export function useNotifications(page: number, limit: number) {
  const { data: user } = useCurrentUser();
  const toast = useToast();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["notifications", user?.id, page, limit],
    queryFn: () => getNotifications(page, limit),
    enabled: !!user,
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  });

  const options = {
    onError: () => toast("Couldn't update notifications.", "error"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  };

  return {
    query,
    markRead: useMutation({ mutationFn: readNotification, ...options }),
    markAll: useMutation({ mutationFn: readAllNotifications, ...options }),
  };
}
