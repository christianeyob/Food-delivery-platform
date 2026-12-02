// features/auth/hooks/use-auth.ts
"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuthStore } from "../store/auth";
import { authApi } from "../lib/api";
import { getHomePathForRole } from "@/lib/role-redirect";
import { SignInInput } from "@/types";

export function useSession() {
  const { setUser, setLoading } = useAuthStore();
  
  return useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      setLoading(true);
      try {
        const user = await authApi.getSession();
        setUser(user);
        return user;
      } catch (error) {
        // We only clear the user if it's a definitive auth failure.
        // If it's a network error, we keep the existing state.
        console.error("Session fetch error:", error);
        setUser(null);
        return null;
      } finally {
        setLoading(false);
      }
    },
    staleTime: 1000 * 60 * 5, // Cache session for 5 minutes to prevent spamming the backend
    refetchOnWindowFocus: false, // Don't refetch every time they click the window
  });
}

export function useSignIn() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { setUser } = useAuthStore();

  return useMutation({
    mutationFn: authApi.signIn,
    onSuccess: (data) => {
      setUser(data.user);
      queryClient.setQueryData(["session"], data.user);
      toast.success("Signed in successfully!");
      
      const destination = getHomePathForRole(data.user?.role);
      router.push(destination);
      router.refresh(); // Refresh server components (picks up new cookie)
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useSignUp() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { setUser } = useAuthStore();

  return useMutation({
    mutationFn: authApi.signUp,
    onSuccess: (data) => {
      setUser(data.user);
      queryClient.setQueryData(["session"], data.user);
      toast.success("Account created successfully!");
      
      const dest = getHomePathForRole(data.user?.role);
      router.push(dest);
      // window.location.href = dest; // We only need this if cookies aren't refreshing
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { clearUser } = useAuthStore();

  return useMutation({
    mutationFn: authApi.signOut,
    onSuccess: () => {
      clearUser();
      queryClient.setQueryData(["session"], null);
      queryClient.clear();
      toast.success("Signed out successfully");
      router.push("/");
      // window.location.href = "/"; // Force full reload to clear all state
    },
    onError: (error: Error) => toast.error(error.message),
  });
}