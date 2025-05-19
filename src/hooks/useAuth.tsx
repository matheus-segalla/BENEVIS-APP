
import { useEffect, useState, useCallback } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import { useNavigate } from "react-router-dom";
import { connectionManager } from "@/utils/connectionManager";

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

// Log security events to console and potentially to a server endpoint
const logSecurityEvent = (event: string, details: any) => {
  console.log(`SECURITY EVENT: ${event}`, details);
  // In the future, this could send logs to a server endpoint
};

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [temporaryLockUntil, setTemporaryLockUntil] = useState<Date | null>(null);
  
  // Use try/catch to safely use useNavigate only if we're in a Router context
  let navigate;
  try {
    navigate = useNavigate();
  } catch (error) {
    // If we're outside Router context, navigate will be undefined
    // We handle this case in the navigation functions
  }

  // Check if account is temporarily locked
  const isTemporarilyLocked = useCallback(() => {
    if (!temporaryLockUntil) return false;
    return new Date() < temporaryLockUntil;
  }, [temporaryLockUntil]);

  // Reset login attempts after 30 minutes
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

  // Periodic authorization check
  useEffect(() => {
    if (!user) return;
    
    const checkAuthorization = () => {
      if (user.email !== AUTHORIZED_EMAIL) {
        logSecurityEvent('unauthorized_access_attempt', { email: user.email });
        signOut(); // Force sign out if email not authorized
        toast.error("Acesso não autorizado. Você foi desconectado.");
      }
    };
    
    // Check immediately and then every 5 minutes
    checkAuthorization();
    const interval = setInterval(checkAuthorization, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [user]);

  // Connection status monitoring for auth
  useEffect(() => {
    const removeListener = connectionManager.addStatusListener((status) => {
      if (status === 'online' && user) {
        // When coming back online with a user session, verify session is valid
        supabase.auth.getSession().then(({ data, error }) => {
          if (error || !data.session) {
            console.warn('Session invalid after reconnection:', error);
            // Force re-login
            signOut();
            toast.error("Sua sessão expirou. Por favor, faça login novamente.");
          }
        });
      }
    });
    
    return removeListener;
  }, [user]);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          if (session.user.email !== AUTHORIZED_EMAIL) {
            logSecurityEvent('unauthorized_sign_in', { email: session.user.email });
            // Force immediate sign out
            setTimeout(() => signOut(), 0);
            return;
          } else {
            logSecurityEvent('successful_sign_in', { email: session.user.email });
          }
        } else if (event === 'SIGNED_OUT') {
          logSecurityEvent('sign_out', { userId: user?.id });
        } else if (event === 'TOKEN_REFRESHED') {
          logSecurityEvent('token_refreshed', { userId: user?.id });
        }
        
        // Update state with new session information
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
      
      // Check if existing user is authorized
      if (session?.user && session.user.email !== AUTHORIZED_EMAIL) {
        logSecurityEvent('unauthorized_session_detected', { email: session.user.email });
        signOut(); // Force sign out if not authorized
      }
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
      logSecurityEvent('unauthorized_login_attempt', { email });
      
      // Increment login attempts and potentially lock account
      const newAttempts = loginAttempts + 1;
      setLoginAttempts(newAttempts);
      
      if (newAttempts >= 5) {
        const lockUntil = new Date(new Date().getTime() + 30 * 60 * 1000); // 30 minutes
        setTemporaryLockUntil(lockUntil);
        throw new Error("Múltiplas tentativas detectadas. Acesso temporariamente bloqueado.");
      }
      
      throw new Error("Este email não está autorizado a acessar o sistema");
    }

    // Verify connection status before attempting login
    if (!navigator.onLine) {
      throw new Error("Você parece estar offline. Por favor, verifique sua conexão com a internet e tente novamente.");
    }

    // Clean up existing auth state and attempt global sign-out
    cleanupAuthState();
    try {
      await supabase.auth.signOut({ scope: 'global' });
    } catch (error) {
      // Continue even if this fails
      console.log("Error during global sign-out:", error);
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        logSecurityEvent('failed_login', { email, error: error.message });
        
        // Increment login attempts for password failures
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
      } else if (error.message.includes("Network error")) {
        throw new Error("Erro de conexão. Verifique sua internet e tente novamente.");
      } else {
        throw error;
      }
    }
  };

  const signUp = async (email: string, password: string) => {
    // Only allow sign up for authorized email
    if (email.toLowerCase() !== AUTHORIZED_EMAIL.toLowerCase()) {
      logSecurityEvent('unauthorized_signup_attempt', { email });
      throw new Error("Apenas emails autorizados podem se cadastrar no sistema");
    }
    
    // Extract username from the email (part before @)
    const username = email.split('@')[0];
    
    // Verify connection before attempting signup
    if (!navigator.onLine) {
      throw new Error("Você parece estar offline. Por favor, verifique sua conexão com a internet e tente novamente.");
    }
    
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
      logSecurityEvent('failed_signup', { email, error: error.message });
      
      if (error.message.includes("User already registered")) {
        throw new Error("Este email já está cadastrado");
      } else {
        throw error;
      }
    }
    
    logSecurityEvent('successful_signup', { email });
    return data;
  };

  const signOut = async () => {
    try {
      // Clean up auth state
      cleanupAuthState();
      
      // Attempt global sign out
      try {
        await supabase.auth.signOut({ scope: 'global' });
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
      logSecurityEvent('unauthorized_verification_request', { email });
      throw new Error("Este email não está autorizado");
    }
    
    if (!navigator.onLine) {
      throw new Error("Você está offline. Verifique sua conexão com a internet e tente novamente.");
    }
    
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth`,
      }
    });

    if (error) {
      logSecurityEvent('failed_verification_resend', { email, error: error.message });
      throw error;
    }

    logSecurityEvent('verification_email_resent', { email });
    return true;
  };

  // Add a method to enable MFA (multi-factor authentication)
  const setupMFA = async () => {
    if (!user) throw new Error("Usuário não está autenticado");
    
    logSecurityEvent('mfa_setup_initiated', { userId: user.id });
    
    // This would typically redirect to Supabase's MFA setup page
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
