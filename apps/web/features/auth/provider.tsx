// features/auth/provider.tsx
'use client';
import { createContext, useContext, useEffect } from 'react';
import { useSession, useSignIn, useSignUp, useSignOut } from './hooks/use-auth';
import { useAuthStore } from './store/auth';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  signIn: (data: { email: string; password: string }) => Promise<void>;
  signUp: (data: { email: string; password: string; name: string }) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children, initialUser = null }: { children: React.ReactNode; initialUser?: User | null }) {
  const { data: sessionUser, isLoading: sessionLoading, refetch } = useSession();
  const signInMutation = useSignIn();
  const signUpMutation = useSignUp();
  const signOutMutation = useSignOut();
  const { user, setUser } = useAuthStore();

  useEffect(() => {
    if (sessionUser) setUser(sessionUser);
    else if (initialUser) setUser(initialUser);
  }, [sessionUser, initialUser, setUser]);

  const refreshUser = async () => {
    const result = await refetch();
    if (result.data) setUser(result.data);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoading: sessionLoading || signInMutation.isPending || signUpMutation.isPending || signOutMutation.isPending,
      signIn: signInMutation.mutateAsync,
      signUp: signUpMutation.mutateAsync,
      signOut: signOutMutation.mutateAsync,
      refreshUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};