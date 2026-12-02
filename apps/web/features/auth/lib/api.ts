// features/auth/lib/api.ts
import { createAuthClient } from "better-auth/client";
import { SignInInput } from "@/types";

// Better Auth Client (for future use, e.g. OAuth)
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3000",
  fetchOptions: { credentials: "include" },
});

// Custom API fetchers
export const authApi = {
  getSession: async () => {
    try {
      const res = await fetch("/api/users/me", { credentials: "include" });
      if (!res.ok) return null;
      const data = await res.json();
      return data.user;
    } catch {
      return null;
    }
  },
  signIn: async (data: SignInInput) => {
    const res = await fetch("/api/auth/sign-in/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.message || `Sign in failed: ${res.status}`);
    }
    return res.json();
  },
  signUp: async (data: { email: string; password: string; name: string }) => {
    const res = await fetch("/api/auth/sign-up/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.message || "Sign up failed");
    }
    return res.json();
  },
  signOut: async () => {
    const res = await fetch("/api/auth/sign-out", {
      method: "POST",
      credentials: "include",
    });
    if (!res.ok) throw new Error("Sign out failed");
    return res.json();
  },
};