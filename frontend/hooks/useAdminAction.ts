import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui/Toast";
import { errorMessage } from "@/lib/utils/format";

/** Runs a moderation call, reports the outcome and refreshes admin and public data. */
export function useAdminAction() {
  const toast = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ run }: { run: () => Promise<unknown>; done: string }) => run(),
    onSuccess: (_, { done }) => toast(done),
    onError: (error) => toast(errorMessage(error), "error"),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });
}
