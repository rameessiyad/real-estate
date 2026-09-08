import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as profileApi from "@/lib/api/profile";
import { authKeys } from "./useAuth";
import type { ProfileValues } from "@/lib/validation/profile";

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: ProfileValues) => profileApi.updateProfile(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.currentUser });
    },
  });
}
