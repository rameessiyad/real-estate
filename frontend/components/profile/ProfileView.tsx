"use client";

import { useCurrentUser } from "@/hooks/useAuth";
import { Avatar } from "@/components/ui/Avatar";
import { PostListingButton } from "@/components/listings/PostListingButton";
import { ProfileForm } from "./ProfileForm";

export function ProfileView() {
  const { data: user } = useCurrentUser();
  if (!user) return null;

  const { profile } = user;
  const name = profile ? `${profile.firstName} ${profile.lastName}`.trim() : user.email;
  const fields = [profile?.firstName, profile?.lastName, profile?.phone, profile?.bio];
  const completion = Math.round((fields.filter((f) => f?.trim()).length / fields.length) * 100);

  return (
    <div>
      <header className="card overflow-hidden">
        <div className="h-24 bg-ink" />
        <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 flex-col sm:flex-row sm:items-end sm:gap-4">
            <Avatar name={name} src={profile?.profileImage} className="-mt-10 h-20 w-20 border-4 border-surface text-xl" />
            <div className="mt-3 min-w-0">
              <h1 className="truncate font-heading text-3xl font-semibold">{name}</h1>
              {profile?.username && <p className="text-sm text-text-muted">@{profile.username}</p>}
            </div>
          </div>
          <PostListingButton />
        </div>
      </header>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <ProfileForm user={user} />

        <aside className="space-y-6">
          <section className="card p-5">
            <h2 className="font-heading text-lg font-semibold">Account</h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div>
                <dt className="text-text-muted">Email</dt>
                <dd className="break-all font-semibold">{user.email}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Account type</dt>
                <dd className="font-semibold">{user.role === "ADMIN" ? "Administrator" : "Member"}</dd>
              </div>
            </dl>
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between text-sm font-semibold">
              <h2>Profile completion</h2>
              <span>{completion}%</span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded bg-surface-muted" role="progressbar" aria-label="Profile completion" aria-valuenow={completion} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full bg-primary transition-[width] duration-500" style={{ width: `${completion}%` }} />
            </div>
            <p className="mt-3 text-xs leading-5 text-text-muted">A phone number and short bio help others know who they are dealing with.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
