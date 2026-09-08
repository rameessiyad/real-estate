"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";
import { useGoogleLogin } from "@/hooks/useAuth";
import { useTheme } from "@/components/theme/ThemeContext";

export function GoogleAuthButton() {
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
      className="w-full overflow-hidden rounded-xl shadow-sm transition-shadow duration-200 hover:shadow-md"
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
          shape="pill"
          logo_alignment="left"
          text="continue_with"
          width={width}
        />
      )}

      {googleLoginMutation.isPending && (
        <p className="mt-2 text-center text-sm text-text-muted">
          Signing you in…
        </p>
      )}
    </div>
  );
}
