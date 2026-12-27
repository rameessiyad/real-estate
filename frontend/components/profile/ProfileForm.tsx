"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, type ProfileValues } from "@/lib/validation/profile";
import { useUpdateProfile } from "@/hooks/useProfile";
import type { getCurrentUser } from "@/lib/api/auth";
import { errorMessage } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";

type User = Awaited<ReturnType<typeof getCurrentUser>>;

export function ProfileForm({ user }: { user: User }) {
  const toast = useToast();
  const update = useUpdateProfile();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    // `values` keeps the form in step with the server data.
    values: {
      firstName: user.profile?.firstName ?? "",
      lastName: user.profile?.lastName ?? "",
      username: user.profile?.username ?? "",
      phone: user.profile?.phone ?? "",
      bio: user.profile?.bio ?? "",
    },
  });

  const onSubmit = (values: ProfileValues) =>
    update.mutate(values, {
      onSuccess: () => {
        reset(values);
        toast("Profile updated");
      },
    });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card p-5 sm:p-7">
      <h2 className="font-heading text-xl font-semibold">Edit profile</h2>

      {update.isError && (
        <p role="alert" className="mt-4 rounded-md bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
          {errorMessage(update.error, "Couldn't update your profile. Please try again.")}
        </p>
      )}

      <div className="mt-5 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="First name" autoComplete="given-name" error={errors.firstName?.message} {...register("firstName")} />
          <Input label="Last name" autoComplete="family-name" error={errors.lastName?.message} {...register("lastName")} />
        </div>
        {/* The API does not accept username changes. */}
        <Input label="Username" readOnly hint="Usernames can't be changed." className="bg-surface-muted text-text-muted" {...register("username")} />
        <Input label="Phone number" type="tel" autoComplete="tel" maxLength={20} hint="Shown on your published listings." error={errors.phone?.message} {...register("phone")} />
        <Textarea label="Bio" maxLength={280} hint="Up to 280 characters." placeholder="A little about you" error={errors.bio?.message} {...register("bio")} />
      </div>

      <div className="mt-6 flex justify-end gap-3 border-t border-border pt-5">
        <Button variant="outline" onClick={() => reset()} disabled={!isDirty}>Reset</Button>
        <Button type="submit" loading={update.isPending} disabled={!isDirty}>Save changes</Button>
      </div>
    </form>
  );
}
