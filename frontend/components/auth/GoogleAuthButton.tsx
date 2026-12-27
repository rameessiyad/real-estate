"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";
import { useGoogleLogin } from "@/hooks/useAuth";
import { Spinner } from "@/components/ui/Spinner";
import { errorMessage } from "@/lib/utils/format";
import { useTheme } from "@/components/theme/ThemeContext";

/** Hidden when no Google client id is configured, rather than shown broken. */
export function GoogleAuthButton() {
  return process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? <GoogleSignIn /> : null;
}

function GoogleSignIn() {
  const router = useRouter();
  const googleLoginMutation = useGoogleLogin();
  const { resolvedTheme } = useTheme();

  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.floor(entry.contentRect.width));
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="flex min-h-11 w-full flex-col items-center overflow-hidden [color-scheme:light]"
    >
      {width && (
        <GoogleLogin
          key={`${resolvedTheme}-${width}`} // re-mount so theme/width changes actually apply
          onSuccess={(res) => {
            if (!res.credential) return;
            googleLoginMutation.mutate(res.credential, {
              onSuccess: () => {
                router.push("/");
                router.refresh();
              },
            });
          }}
          onError={() => {
            /* GoogleLogin already shows its own inline error state */
          }}
          theme={resolvedTheme === "dark" ? "filled_black" : "outline"}
          size="large"
          shape="rectangular"
          logo_alignment="left"
          text="continue_with"
          width={Math.min(width, 400)}
        />
      )}

      {googleLoginMutation.isError && (
        <p role="alert" className="mt-2 text-center text-sm text-danger">
          {errorMessage(googleLoginMutation.error, "Google sign-in failed. Please try again.")}
        </p>
      )}

      {googleLoginMutation.isPending && (
        <p className="mt-2 flex items-center gap-2 text-center text-sm text-text-muted">
          <Spinner label="Signing in" /> Signing you in…
        </p>
      )}
    </div>
  );
}
