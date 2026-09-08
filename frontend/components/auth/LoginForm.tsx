"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AxiosError } from "axios";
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

  const serverError =
    loginMutation.error instanceof AxiosError
      ? (loginMutation.error.response?.data?.message ??
        "Login failed. Please try again.")
      : loginMutation.isError
        ? "Something went wrong. Please try again."
        : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Log in to manage your listings
        </p>
      </div>

      {serverError && (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
          {serverError}
        </p>
      )}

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

      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-text-muted">
          <input type="checkbox" className="rounded border-border" />
          Remember me
        </label>
        <a href="#" className="font-medium text-primary hover:underline">
          Forgot password?
        </a>
      </div>

      <Button
        type="submit"
        variant="gradient"
        fullWidth
        loading={loginMutation.isPending}
      >
        Log In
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
        Don&apos;t have an account?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="font-semibold cursor-pointer text-primary hover:underline"
        >
          Sign up
        </button>
      </p>
    </form>
  );
}
