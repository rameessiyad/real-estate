import type { Metadata } from "next";
import { LoginView } from "@/components/auth/LoginView";
import { NO_INDEX } from "@/lib/site";

export const metadata: Metadata = { title: "Log in", robots: NO_INDEX };

export default function LoginPage() {
  return <LoginView />;
}
