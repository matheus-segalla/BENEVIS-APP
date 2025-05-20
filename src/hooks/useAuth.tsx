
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

  // Simplified auth state management with single listener
  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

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

    // Clean up existing auth state and attempt sign-out
    cleanupAuthState();
    try {
      await supabase.auth.signOut();
    } catch (error) {
      // Continue even if this fails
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
        if (navigate) navigate("/");
        toast.success("Login realizado com sucesso!");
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

  const signOut = async () => {
    try {
      // Clean up auth state
      cleanupAuthState();
      
      // Attempt sign out
      try {
        await supabase.auth.signOut();
      } catch (err) {
        // Ignore errors on signout
      }
      
      // Clear state
      setUser(null);
      setSession(null);
      
      // Force page reload for a clean state
      if (navigate) navigate("/auth");
      else window.location.href = "/auth";
      
      toast.success("Logout realizado com sucesso!");
    } catch (error: any) {
      console.error("Logout error:", error);
      toast.error("Erro ao fazer logout");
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

  // Simplified MFA setup function
  const setupMFA = async () => {
    if (!user) throw new Error("Usuário não está autenticado");
    
    if (navigate) navigate('/auth/mfa');
    return true;
  };

  return {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    resendVerificationEmail,
    setupMFA,
    isTemporarilyLocked: isTemporarilyLocked(),
    loginAttempts
  };
};
