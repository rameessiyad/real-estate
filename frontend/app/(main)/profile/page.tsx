import type { Metadata } from "next";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { ProfileView } from "@/components/profile/ProfileView";

export const metadata: Metadata = { title: "Your profile" };

export default function ProfilePage() {
  return (
    <div className="container-page max-w-5xl py-10">
      <RequireAuth>
        <ProfileView />
      </RequireAuth>
    </div>
  );
}
