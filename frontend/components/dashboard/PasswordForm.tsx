"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { changePassword } from "@/lib/api/dashboard";
import { errorMessage } from "@/lib/utils/format";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(8, "Use at least 8 characters").max(72, "Use 72 characters or fewer"),
    confirm: z.string().min(1, "Confirm the new password"),
  })
  .refine((v) => v.newPassword === v.confirm, { path: ["confirm"], message: "Passwords don't match" });

export function PasswordForm() {
  const toast = useToast();
  const save = useMutation({ mutationFn: changePassword });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { currentPassword: "", newPassword: "", confirm: "" } });

  const onSubmit = ({ currentPassword, newPassword }: z.infer<typeof schema>) =>
    save.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          reset();
          toast("Password changed. Other devices were signed out.");
        },
      },
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {save.isError && (
        <p role="alert" className="rounded-md bg-danger/10 px-4 py-3 text-sm text-danger">{errorMessage(save.error)}</p>
      )}
      <PasswordInput label="Current password" autoComplete="current-password" error={errors.currentPassword?.message} {...register("currentPassword")} />
      <PasswordInput label="New password" autoComplete="new-password" error={errors.newPassword?.message} {...register("newPassword")} />
      <PasswordInput label="Confirm new password" autoComplete="new-password" error={errors.confirm?.message} {...register("confirm")} />
      <Button type="submit" loading={save.isPending}>Change password</Button>
    </form>
  );
}
