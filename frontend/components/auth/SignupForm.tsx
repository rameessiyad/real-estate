"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
import { signupSchema, type SignupValues } from "@/lib/validation/auth";
import { useSignup } from "@/hooks/useAuth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

export function SignupForm({ onSwitch }: { onSwitch: () => void }) {
  const router = useRouter();
  const signupMutation = useSignup();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupValues>({ resolver: zodResolver(signupSchema) });

  const onSubmit = (values: SignupValues) => {
    signupMutation.mutate(values, {
      onSuccess: () => {
        router.push("/");
        router.refresh();
      },
    });
  };

  const serverError =
    signupMutation.error instanceof AxiosError
      ? (signupMutation.error.response?.data?.message ??
        "Signup failed. Please try again.")
      : signupMutation.isError
        ? "Something went wrong. Please try again."
        : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Start browsing or listing properties
        </p>
      </div>

      {serverError && (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
          {serverError}
        </p>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="First name"
          placeholder="John"
          error={errors.firstName?.message}
          {...register("firstName")}
        />
        <Input
          label="Last name"
          placeholder="Doe"
          error={errors.lastName?.message}
          {...register("lastName")}
        />
      </div>

      <Input
        label="Username"
        placeholder="johndoe"
        error={errors.username?.message}
        {...register("username")}
      />
      <Input
        label="Email"
        type="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email")}
      />
      <Input
        label="Password"
        type="password"
        placeholder="••••••••"
        error={errors.password?.message}
        {...register("password")}
      />
      <Input
        label="Confirm password"
        type="password"
        placeholder="••••••••"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />

      <Button
        type="submit"
        variant="gradient"
        fullWidth
        loading={signupMutation.isPending}
      >
        Create Account
      </Button>

      <div className="relative my-1">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-surface px-3 text-text-muted">or</span>
        </div>
      </div>

      <GoogleAuthButton />

      <p className="text-center text-sm text-text-muted">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="font-semibold text-primary cursor-pointer hover:underline"
        >
          Log in
        </button>
      </p>
    </form>
  );
}
