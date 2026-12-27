"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { errorMessage } from "@/lib/utils/format";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { AuthDivider } from "@/components/auth/AuthDivider";
import { loginSchema, type LoginValues } from "@/lib/validation/auth";
import { useLogin } from "@/hooks/useAuth"; 
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";

export function LoginForm({ onSwitch }: { onSwitch: () => void }) {
  const router = useRouter();
  const loginMutation = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = (values: LoginValues) => {
    loginMutation.mutate(values, {
      onSuccess: () => {
        router.push("/");
        router.refresh();
      },
    });
  };

  const serverError = loginMutation.isError
    ? errorMessage(loginMutation.error, "Login failed. Please try again.")
    : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      <div>
        <h1 className="font-heading text-3xl font-semibold text-text">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Log in to save properties and manage listings
        </p>
      </div>

      {serverError && (
        <p role="alert" className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
          {serverError}
        </p>
      )}

      <Input
        label="Email"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <PasswordInput
        label="Password"
        placeholder="••••••••"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />

      <Button
        type="submit"
        size="lg"
        fullWidth
        loading={loginMutation.isPending}
      >
        Log In
      </Button>

      <AuthDivider />

      <GoogleAuthButton />

      <p className="text-center text-sm text-text-muted">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="font-semibold text-primary hover:underline"
        >
          Sign up
        </button>
      </p>
    </form>
  );
}
