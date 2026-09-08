// components/auth/LoginForm.tsx
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type LoginValues } from "@/lib/validators/auth.schema";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function LoginForm({ onSwitch }: { onSwitch: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginValues) => {
    // TODO: call api.post("/auth/login", values)
    console.log(values);
  };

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

      <Button type="submit" variant="gradient" fullWidth loading={isSubmitting}>
        Log In
      </Button>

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
