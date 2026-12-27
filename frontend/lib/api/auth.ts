import { LoginValues, SignupValues } from "../validation/auth";
import { api } from "./client";

interface AuthUser {
  id: string;
  email: string;
  role: "USER" | "ADMIN";
  provider: "CREDENTIALS" | "GOOGLE";
  profile?: {
    firstName: string;
    lastName: string;
    username: string;
    phone?: string;
    bio?: string;
    profileImage?: string | null;
    location?: string | null;
  } | null;
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

// Tokens are set as httpOnly cookies; nothing is returned in the body.
export async function login(values: LoginValues) {
  await api.post("/auth/login", values);
}

export async function signup(values: SignupValues) {
  await api.post("/auth/signup", values);
}

export async function googleLogin(credential: string) {
  await api.post("/auth/google", { credential });
}

export async function logout() {
  await api.post("/auth/logout");
}

export async function getCurrentUser() {
  const { data } = await api.get<ApiEnvelope<AuthUser>>("/auth/me");
  return data.data;
}
