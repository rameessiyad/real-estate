import { LoginValues, SignupValues } from "../validation/auth";
import { api } from "./client";

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthUser {
  id: string;
  email: string;
  role: "USER" | "ADMIN";
  profile?: {
    firstName: string;
    lastName: string;
    username: string;
    phone?: string;
    bio?: string;
    profileImage?: string | null;
  } | null;
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function login(values: LoginValues) {
  const { data } = await api.post<ApiEnvelope<AuthTokens>>(
    "/auth/login",
    values,
  );
  return data.data;
}

export async function signup(values: SignupValues) {
  const { data } = await api.post<ApiEnvelope<AuthTokens>>(
    "/auth/signup",
    values,
  );
  return data.data;
}

export async function googleLogin(credential: string) {
  const { data } = await api.post<ApiEnvelope<AuthTokens>>("/auth/google", {
    credential,
  });
  return data.data;
}

export async function logout() {
  await api.post("/auth/logout");
}

export async function getCurrentUser() {
  const { data } = await api.get<ApiEnvelope<AuthUser>>("/auth/me");
  return data.data;
}
