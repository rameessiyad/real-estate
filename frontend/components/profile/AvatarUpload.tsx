"use client";

import { useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2 } from "lucide-react";
import { uploadAvatar } from "@/lib/api/profile";
import { authKeys } from "@/hooks/useAuth";
import { errorMessage } from "@/lib/utils/format";
import { Avatar } from "@/components/ui/Avatar";
import { useToast } from "@/components/ui/Toast";

export function AvatarUpload({ name, src }: { name: string; src?: string | null }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const queryClient = useQueryClient();
  const upload = useMutation({
    mutationFn: uploadAvatar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: authKeys.currentUser });
      toast("Photo updated");
    },
    onError: (error) => toast(errorMessage(error, "Couldn't upload your photo."), "error"),
  });

  return (
    <div className="relative -mt-10 w-fit">
      <Avatar name={name} src={src} className="h-20 w-20 border-4 border-surface text-xl" />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={upload.isPending}
        aria-label="Change profile photo"
        className="absolute -bottom-1 -right-2 flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-text-muted hover:text-text"
      >
        {upload.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          if (file.size > 10 * 1024 * 1024) return toast("Images must be 10 MB or smaller.", "error");
          upload.mutate(file);
        }}
      />
    </div>
  );
}
