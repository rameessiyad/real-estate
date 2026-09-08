"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { AxiosError } from "axios";
import {
  Camera,
  Mail,
  ShieldCheck,
  UserRound,
  Phone,
  FileText,
  CheckCircle2,
  Sparkles,
  Pencil,
} from "lucide-react";

import { profileSchema, type ProfileValues } from "@/lib/validation/profile";

import { useCurrentUser } from "@/hooks/useAuth";
import { useUpdateProfile } from "@/hooks/useProfile";

import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function ProfilePage() {
  const { data: user, isLoading } = useCurrentUser();
  const updateProfileMutation = useUpdateProfile();

  const [successMsg, setSuccessMsg] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      username: "",
      phone: "",
      bio: "",
    },
  });

  const watchedValues = watch();

  /* ------------------------------------------
     Populate form after user loads
  ------------------------------------------ */

  useEffect(() => {
    if (user?.profile) {
      reset({
        firstName: user.profile.firstName ?? "",
        lastName: user.profile.lastName ?? "",
        username: user.profile.username ?? "",
        phone: user.profile.phone ?? "",
        bio: user.profile.bio ?? "",
      });
    }
  }, [user, reset]);

  /* ------------------------------------------
     Submit
  ------------------------------------------ */

  const onSubmit = (values: ProfileValues) => {
    setSuccessMsg(false);

    updateProfileMutation.mutate(values, {
      onSuccess: () => {
        setSuccessMsg(true);
      },
    });
  };

  /* ------------------------------------------
     Server error
  ------------------------------------------ */

  const serverError =
    updateProfileMutation.error instanceof AxiosError
      ? (updateProfileMutation.error.response?.data?.message ??
        "Couldn't update your profile. Please try again.")
      : updateProfileMutation.isError
        ? "Something went wrong. Please try again."
        : null;

  /* ------------------------------------------
     Initials
  ------------------------------------------ */

  const initials = user?.profile
    ? `${user.profile.firstName?.[0] ?? ""}${user.profile.lastName?.[0] ?? ""}`.toUpperCase()
    : (user?.email?.[0]?.toUpperCase() ?? "U");

  /* ------------------------------------------
     Profile completion
  ------------------------------------------ */

  const profileCompletion = useMemo(() => {
    const fields = [
      watchedValues.firstName,
      watchedValues.lastName,
      watchedValues.username,
      watchedValues.phone,
      watchedValues.bio,
    ];

    const completed = fields.filter(
      (value) => value && value.trim().length > 0,
    ).length;

    return Math.round((completed / fields.length) * 100);
  }, [watchedValues]);

  /* ------------------------------------------
     Form reset
  ------------------------------------------ */

  const handleReset = () => {
    if (!user?.profile) return;

    reset({
      firstName: user.profile.firstName ?? "",
      lastName: user.profile.lastName ?? "",
      username: user.profile.username ?? "",
      phone: user.profile.phone ?? "",
      bio: user.profile.bio ?? "",
    });

    setSuccessMsg(false);
  };

  /* ------------------------------------------
     Loading
  ------------------------------------------ */

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg px-6 py-12 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <div className="animate-pulse">
            <div className="h-8 w-52 rounded-lg bg-surface-muted" />
            <div className="mt-3 h-4 w-80 rounded bg-surface-muted" />

            <div className="mt-10 grid gap-6 lg:grid-cols-[320px_1fr]">
              <div className="h-[420px] rounded-3xl bg-surface-muted" />
              <div className="h-[650px] rounded-3xl bg-surface-muted" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------
     No user
  ------------------------------------------ */

  if (!user) {
    return (
      <div className="min-h-screen bg-bg px-6 py-24 lg:px-12">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <ShieldCheck className="h-7 w-7 text-primary" />
          </div>

          <h1 className="mt-6 font-heading text-3xl font-bold text-text">
            Login required
          </h1>

          <p className="mt-3 text-text-muted">
            You need to be logged in to view and manage your profile.
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-bg px-6 py-10 lg:px-12 lg:py-14">
      <div className="mx-auto max-w-6xl">
        {/* =========================================
            PAGE HEADER
        ========================================== */}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Account settings
          </div>

          <h1 className="mt-4 font-heading text-4xl font-extrabold tracking-tight text-text sm:text-5xl">
            Your profile
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-7 text-text-muted sm:text-lg">
            Keep your profile up to date so buyers, renters, and other users
            know who they are connecting with.
          </p>
        </motion.div>

        {/* =========================================
            MAIN GRID
        ========================================== */}

        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          {/* =======================================
              LEFT PROFILE CARD
          ======================================== */}

          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:sticky lg:top-6"
          >
            <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">
              {/* Gradient header */}
              <div className="relative h-28 overflow-hidden bg-[linear-gradient(135deg,var(--color-primary),var(--color-accent))]">
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute -right-10 -top-16 h-44 w-44 rounded-full border-[20px] border-white/30" />
                  <div className="absolute -bottom-24 -left-10 h-44 w-44 rounded-full border-[20px] border-white/20" />
                </div>
              </div>

              <div className="px-6 pb-6">
                {/* Avatar */}
                <div className="relative -mt-12">
                  <div className="relative inline-block">
                    <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-4 border-surface bg-[linear-gradient(135deg,var(--color-primary),var(--color-accent))] text-2xl font-extrabold text-white shadow-xl">
                      {initials}
                    </div>

                    <button
                      type="button"
                      aria-label="Change profile photo"
                      className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-surface bg-surface-muted text-text-muted shadow-sm transition-all hover:scale-105 hover:text-primary"
                    >
                      <Camera className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* User info */}
                <div className="mt-5">
                  <h2 className="font-heading text-xl font-bold text-text">
                    {user.profile
                      ? `${user.profile.firstName ?? ""} ${
                          user.profile.lastName ?? ""
                        }`.trim() || "Your profile"
                      : "Your profile"}
                  </h2>

                  <p className="mt-1 flex items-center gap-2 text-sm text-text-muted">
                    <Mail className="h-4 w-4 shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </p>

                  <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1.5 text-xs font-semibold text-success">
                    <ShieldCheck className="h-3.5 w-3.5" />

                    {user.role === "ADMIN"
                      ? "Admin account"
                      : "Verified account"}
                  </div>
                </div>

                {/* Divider */}
                <div className="my-6 border-t border-border" />

                {/* Completion */}
                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-text">
                        Profile completion
                      </p>

                      <p className="mt-1 text-xs text-text-muted">
                        Complete your profile for a better experience.
                      </p>
                    </div>

                    <span className="font-heading text-lg font-bold text-primary">
                      {profileCompletion}%
                    </span>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${profileCompletion}%`,
                      }}
                      transition={{
                        duration: 0.8,
                        ease: "easeOut",
                      }}
                      className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-primary),var(--color-accent))]"
                    />
                  </div>
                </div>

                {/* Profile tips */}
                <div className="mt-6 rounded-2xl bg-primary/5 p-4">
                  <div className="flex gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-text">
                        Make your profile stand out
                      </p>

                      <p className="mt-1 text-xs leading-5 text-text-muted">
                        Add a photo, phone number and short bio to build trust
                        with other users.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.aside>

          {/* =======================================
              RIGHT SIDE
          ======================================== */}

          <div>
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              onSubmit={handleSubmit(onSubmit)}
              className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm"
            >
              {/* Form header */}
              <div className="border-b border-border px-6 py-6 sm:px-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                        <UserRound className="h-5 w-5 text-primary" />
                      </div>

                      <div>
                        <h2 className="font-heading text-xl font-bold text-text">
                          Personal information
                        </h2>

                        <p className="mt-1 text-sm text-text-muted">
                          Update the details associated with your account.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="hidden rounded-xl bg-surface-muted px-3 py-2 text-xs font-medium text-text-muted sm:block">
                    {isDirty ? "Unsaved changes" : "All changes saved"}
                  </div>
                </div>

                {/* Alerts */}
                {serverError && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-5 rounded-xl border border-danger/10 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
                  >
                    {serverError}
                  </motion.div>
                )}

                {successMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-5 flex items-center gap-2 rounded-xl border border-success/10 bg-success/10 px-4 py-3 text-sm font-medium text-success"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Profile updated successfully.
                  </motion.div>
                )}
              </div>

              {/* Form body */}
              <div className="space-y-8 px-6 py-7 sm:px-8">
                {/* --------------------------------
                    NAME
                --------------------------------- */}

                <section>
                  <div className="mb-4 flex items-center gap-2">
                    <div className="h-5 w-1 rounded-full bg-primary" />

                    <h3 className="text-sm font-bold uppercase tracking-wide text-text">
                      Basic details
                    </h3>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input
                      label="First name"
                      error={errors.firstName?.message}
                      {...register("firstName")}
                    />

                    <Input
                      label="Last name"
                      error={errors.lastName?.message}
                      {...register("lastName")}
                    />
                  </div>
                </section>

                {/* --------------------------------
                    ACCOUNT
                --------------------------------- */}

                <section>
                  <div className="mb-4 flex items-center gap-2">
                    <div className="h-5 w-1 rounded-full bg-accent" />

                    <h3 className="text-sm font-bold uppercase tracking-wide text-text">
                      Account details
                    </h3>
                  </div>

                  <div className="space-y-5">
                    <Input
                      label="Username"
                      error={errors.username?.message}
                      {...register("username")}
                    />

                    <Input
                      label="Phone number"
                      type="tel"
                      placeholder="+91 98765 43210"
                      error={errors.phone?.message}
                      {...register("phone")}
                    />
                  </div>
                </section>

                {/* --------------------------------
                    BIO
                --------------------------------- */}

                <section>
                  <div className="mb-4 flex items-center gap-2">
                    <div className="h-5 w-1 rounded-full bg-primary" />

                    <h3 className="text-sm font-bold uppercase tracking-wide text-text">
                      About you
                    </h3>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="bio"
                      className="text-sm font-medium text-text"
                    >
                      Bio
                    </label>

                    <textarea
                      id="bio"
                      rows={5}
                      placeholder="Tell buyers and renters a little about yourself..."
                      className="rounded-xl border-2 border-border bg-surface px-4 py-3 text-[15px] text-text outline-none transition-all duration-200 placeholder:text-text-muted/60 hover:border-text-muted focus:border-primary focus:shadow-[0_0_0_4px_rgba(59,130,246,0.15)]"
                      {...register("bio")}
                    />

                    {errors.bio?.message && (
                      <span className="text-xs text-danger">
                        {errors.bio.message}
                      </span>
                    )}

                    <div className="mt-1 flex items-center gap-2 text-xs text-text-muted">
                      <FileText className="h-3.5 w-3.5" />A short introduction
                      helps people know who they are dealing with.
                    </div>
                  </div>
                </section>
              </div>

              {/* --------------------------------
                  ACTION BAR
              --------------------------------- */}

              <div className="border-t border-border bg-bg/50 px-6 py-5 sm:px-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3 text-sm text-text-muted">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                      <Pencil className="h-4 w-4 text-primary" />
                    </div>

                    <div>
                      <p className="font-medium text-text">
                        Keep your information current
                      </p>

                      <p className="text-xs text-text-muted">
                        Changes are saved to your account.
                      </p>
                    </div>
                  </div>

                  <div className="flex w-full gap-3 sm:w-auto">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleReset}
                      disabled={!isDirty}
                      className="flex-1 sm:flex-none"
                    >
                      Reset
                    </Button>

                    <Button
                      type="submit"
                      variant="gradient"
                      loading={updateProfileMutation.isPending}
                      className="flex-1 shadow-lg shadow-primary/15 sm:flex-none"
                    >
                      Save changes
                    </Button>
                  </div>
                </div>
              </div>
            </motion.form>

            {/* =======================================
                EXTRA ACCOUNT CARDS
            ======================================== */}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.25,
                }}
                whileHover={{ y: -3 }}
                className="rounded-2xl border border-border bg-surface p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                    <Mail className="h-4 w-4 text-primary" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-text">
                      Email address
                    </p>

                    <p className="mt-1 text-xs text-text-muted">{user.email}</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Verified
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.35,
                }}
                whileHover={{ y: -3 }}
                className="rounded-2xl border border-border bg-surface p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10">
                    <Phone className="h-4 w-4 text-accent" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-text">
                      Phone number
                    </p>

                    <p className="mt-1 text-xs text-text-muted">
                      {user.profile?.phone || "Not added yet"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-text-muted">
                  {user.profile?.phone ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                      Added to profile
                    </>
                  ) : (
                    "Add your number to complete your profile"
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
