
import { useState, useEffect, useCallback } from "react";
import { Session, User } from "@supabase/supabase-js";

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  loginAttempts: number;
  temporaryLockUntil: Date | null;
  isAuthInitialized: boolean;
}

export const useAuthState = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [temporaryLockUntil, setTemporaryLockUntil] = useState<Date | null>(null);
  const [isAuthInitialized, setIsAuthInitialized] = useState(false);
  
  // Verificar se a conta está temporariamente bloqueada
  const isTemporarilyLocked = useCallback(() => {
    if (!temporaryLockUntil) return false;
    return new Date() < temporaryLockUntil;
  }, [temporaryLockUntil]);

  // Redefinir tentativas de login após 30 minutos
  useEffect(() => {
    const resetAttemptsInterval = setInterval(() => {
      if (loginAttempts > 0) {
        setLoginAttempts(0);
      }
      if (temporaryLockUntil && new Date() > temporaryLockUntil) {
        setTemporaryLockUntil(null);
      }
    }, 30 * 60 * 1000); // 30 minutos
    
    return () => clearInterval(resetAttemptsInterval);
  }, [loginAttempts, temporaryLockUntil]);

  return {
    user,
    setUser,
    session,
    setSession,
    loading,
    setLoading,
    loginAttempts,
    setLoginAttempts,
    temporaryLockUntil,
    setTemporaryLockUntil,
    isAuthInitialized,
    setIsAuthInitialized,
    isTemporarilyLocked: isTemporarilyLocked()
  };
};
