import { useEffect, useState, useCallback } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

// Authorized email - only this email can access the system
const AUTHORIZED_EMAIL = "benevisloja@gmail.com";

// Helper function to clean up all Supabase auth state
const cleanupAuthState = () => {
  // Remove standard auth tokens
  localStorage.removeItem('supabase.auth.token');
  
  // Remove all Supabase auth keys from localStorage
  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
      localStorage.removeItem(key);
    }
  });
  
  // Remove from sessionStorage if in use
  Object.keys(sessionStorage || {}).forEach((key) => {
    if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
      sessionStorage.removeItem(key);
    }
  });
};

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [temporaryLockUntil, setTemporaryLockUntil] = useState<Date | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  
  let navigate;
  try {
    navigate = useNavigate();
  } catch (error) {
    // If we're outside Router context, navigate will be undefined
  }

  // Check if account is temporarily locked
  const isTemporarilyLocked = useCallback(() => {
    if (!temporaryLockUntil) return false;
    return new Date() < temporaryLockUntil;
  }, [temporaryLockUntil]);

  // Reset login attempts after 30 minutes - now simplified
  useEffect(() => {
    const resetAttemptsInterval = setInterval(() => {
      if (loginAttempts > 0) {
        setLoginAttempts(0);
      }
      if (temporaryLockUntil && new Date() > temporaryLockUntil) {
        setTemporaryLockUntil(null);
      }
    }, 30 * 60 * 1000); // 30 minutes
    
    return () => clearInterval(resetAttemptsInterval);
  }, [loginAttempts, temporaryLockUntil]);

  // Simplified authorization check - only runs once on login
  useEffect(() => {
    if (!user) return;
    
    // Check email authorization once when user is set
    if (user.email !== AUTHORIZED_EMAIL) {
      console.warn('Unauthorized email detected', { email: user.email });
      signOut(); // Force sign out if email not authorized
      toast.error("Acesso não autorizado. Você foi desconectado.");
    }
    
  }, [user]);

  // Enhanced auth state management with better error handling
  useEffect(() => {
    let isMounted = true;
    
    // Set up auth state listener with safer callback
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
      console.log("Auth state change:", event);
      
      if (!isMounted) return;
      
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setSession(null);
      } else {
        setSession(newSession);
        setUser(newSession?.user ?? null);
      }
      
      // Important: Let the app know we've checked session
      setSessionChecked(true);
      setLoading(false);
    });

    // Check for existing session once
    const checkInitialSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        
        if (!isMounted) return;
        
        if (error) {
          console.error("Error getting session:", error);
          setSessionChecked(true);
          setLoading(false);
          return;
        }
        
        setSession(data.session);
        setUser(data.session?.user ?? null);
        setSessionChecked(true);
        setLoading(false);
      } catch (error) {
        console.error("Unexpected error getting session:", error);
        if (isMounted) {
          setSessionChecked(true);
          setLoading(false);
        }
      }
    };

    checkInitialSession();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // New function to verify session validity
  const verifySession = useCallback(async (): Promise<boolean> => {
    if (!session) {
      return false;
    }
    
    try {
      // Try to use the current session - this will fail if token is invalid
      const { data, error } = await supabase.from('products').select('count', { 
        count: 'exact', 
        head: true 
      });
      
      if (error) {
        console.error("Session verification failed:", error);
        
        // If we get a 401/403, the token is invalid
        if (error.code === "PGRST301" || error.code === "401" || error.code === "403") {
          // Force sign out since token is invalid
          await signOut();
          return false;
        }
      }
      
      return true;
    } catch (error) {
      console.error("Error verifying session:", error);
      return false;
    }
  }, [session]);

  // Enhanced sign in with better error handling and token management
  const signIn = async (email: string, password: string) => {
    // Prevent sign-in if temporarily locked
    if (isTemporarilyLocked()) {
      const waitMinutes = Math.ceil((temporaryLockUntil!.getTime() - new Date().getTime()) / 60000);
      throw new Error(`Tentativas excedidas. Tente novamente em ${waitMinutes} minutos.`);
    }
    
    // Check if email is authorized
    if (email.toLowerCase() !== AUTHORIZED_EMAIL.toLowerCase()) {
      const newAttempts = loginAttempts + 1;
      setLoginAttempts(newAttempts);
      
      if (newAttempts >= 5) {
        const lockUntil = new Date(new Date().getTime() + 30 * 60 * 1000); // 30 minutes
        setTemporaryLockUntil(lockUntil);
        throw new Error("Múltiplas tentativas detectadas. Acesso temporariamente bloqueado.");
      }
      
      throw new Error("Este email não está autorizado a acessar o sistema");
    }

    // Clean up existing auth state before attempting login
    cleanupAuthState();

    // First ensure we're signed out
    try {
      await supabase.auth.signOut({ scope: 'global' });
    } catch (error) {
      // Continue even if sign out fails
      console.warn("Error during pre-login signout:", error);
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        const newAttempts = loginAttempts + 1;
        setLoginAttempts(newAttempts);
        
        if (newAttempts >= 5) {
          const lockUntil = new Date(new Date().getTime() + 30 * 60 * 1000); // 30 minutes
          setTemporaryLockUntil(lockUntil);
          throw new Error("Múltiplas tentativas detectadas. Acesso temporariamente bloqueado.");
        }
        
        throw error;
      }
      
      // Reset login attempts on successful login
      setLoginAttempts(0);
      
      // Verificar se o email foi confirmado
      if (data.user && !data.user.email_confirmed_at) {
        throw new Error("Email não confirmado. Por favor, verifique sua caixa de entrada.");
      }
      
      if (data.user) {
        toast.success("Login realizado com sucesso!");
        
        // Instead of using navigate, force a page refresh to ensure clean state
        window.location.href = "/";
        return data;
      }
    } catch (error: any) {
      console.error("Login error:", error);
      
      if (error.message.includes("Invalid login credentials")) {
        throw new Error("Email ou senha inválidos");
      } else if (error.message.includes("Email not confirmed")) {
        throw new Error("Email não confirmado. Por favor, verifique sua caixa de entrada.");
      } else {
        throw error;
      }
    }
  };

  const signUp = async (email: string, password: string) => {
    // Only allow sign up for authorized email
    if (email.toLowerCase() !== AUTHORIZED_EMAIL.toLowerCase()) {
      throw new Error("Apenas emails autorizados podem se cadastrar no sistema");
    }
    
    const username = email.split('@')[0];
    
    // Clean up existing auth state before signup
    cleanupAuthState();
    
    try {
      // Sign out first
      await supabase.auth.signOut({ scope: 'global' });
    } catch (error) {
      // Continue even if sign out fails
    }
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
        data: {
          username: username,
        }
      }
    });

    if (error) {
      if (error.message.includes("User already registered")) {
        throw new Error("Este email já está cadastrado");
      } else {
        throw error;
      }
    }
    
    return data;
  };

  // Enhanced sign out with more thorough cleanup
  const signOut = async () => {
    try {
      setLoading(true);
      
      // Clean up auth state
      cleanupAuthState();
      
      // Clear state first to prevent UI flashing
      setUser(null);
      setSession(null);
      
      // Attempt global sign out
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        // Ignore errors on signout
      }
      
      // Additional localStorage cleanup
      localStorage.removeItem('lastAuthAction');
      localStorage.removeItem('lastSession');
      
      // Force page reload for a clean state
      if (navigate) navigate("/auth");
      else window.location.href = "/auth";
      
      toast.success("Logout realizado com sucesso!");
    } catch (error: any) {
      console.error("Logout error:", error);
      toast.error("Erro ao fazer logout");
      
      // If logout fails, force reload as a fallback
      window.location.href = "/auth";
    } finally {
      setLoading(false);
    }
  };

  // New function to force data refresh after reconnection
  const refreshData = async () => {
    if (!user) return false;
    
    try {
      // Verify session is valid first
      const isValid = await verifySession();
      if (!isValid) {
        toast.error("Sessão inválida. Por favor, faça login novamente.");
        signOut();
        return false;
      }
      
      // Force data refresh via query client invalidation
      // This will be handled by the DataProvider
      return true;
    } catch (error) {
      console.error("Error refreshing data:", error);
      return false;
    }
  };

  const resendVerificationEmail = async (email: string) => {
    // Only allow resend for authorized email
    if (email.toLowerCase() !== AUTHORIZED_EMAIL.toLowerCase()) {
      throw new Error("Este email não está autorizado");
    }
    
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
      }
    });

    if (error) {
      throw error;
    }

    return true;
  };

  // Clear browser storage and reset app
  const resetAppData = async () => {
    try {
      // Clear localStorage except for critical items
      Object.keys(localStorage).forEach(key => {
        if (!key.startsWith('supabase.auth.')) {
          localStorage.removeItem(key);
        }
      });
      
      // Clear sessionStorage
      sessionStorage.clear();
      
      // Clear IndexedDB cache if available
      if (window.indexedDB) {
        const databases = await window.indexedDB.databases();
        databases.forEach(db => {
          if (db.name) window.indexedDB.deleteDatabase(db.name);
        });
      }
      
      toast.success("Dados do aplicativo limpos com sucesso. Reiniciando...");
      
      // Force reload after a short delay
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      
      return true;
    } catch (error) {
      console.error("Error resetting app data:", error);
      toast.error("Erro ao limpar dados do aplicativo");
      return false;
    }
  };

  // New function to set up MFA
  const setupMFA = () => {
    if (navigate) {
      navigate("/auth/mfa");
    } else {
      window.location.href = "/auth/mfa";
    }
  };

  return {
    user,
    session,
    loading,
    sessionChecked,
    signIn,
    signUp,
    signOut,
    resendVerificationEmail,
    verifySession,
    refreshData,
    resetAppData,
    isTemporarilyLocked: isTemporarilyLocked(),
    loginAttempts,
    setupMFA
  };
};
