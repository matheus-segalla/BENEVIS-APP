import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Session, User, WeakPassword } from '@supabase/supabase-js';
import { toast } from 'sonner';
import { authCache } from '@/utils/authCache';
import { getErrorMessage } from '@/lib/errors';
import {
  LOCAL_TEST_EMAIL,
  LOCAL_TEST_PASSWORD,
  clearLocalTestSession,
  getLocalTestSession,
  isLocalTestSessionActive,
  saveLocalTestSession,
} from '@/utils/localTestAuth';

type AuthContextType = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  sessionChecked: boolean;
  signIn: (email: string, password: string) => Promise<{ user: User; session: Session; weakPassword?: WeakPassword; } | { error: string }>;
  signUp: (email: string, password: string) => Promise<{ user: User; session: Session } | { error: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  resetAppData: () => Promise<void>;
  isPasswordRecoveryMode: boolean;
  setIsPasswordRecoveryMode: (value: boolean) => void;
  verifyEmail: (token: string) => Promise<boolean>;
  resendVerificationEmail: (email?: string) => Promise<boolean>;
  verifySession: () => Promise<boolean>;
  loginAttempts: number;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [isPasswordRecoveryMode, setIsPasswordRecoveryMode] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);

  // Check for active session on component mount
  useEffect(() => {
    const getSession = async () => {
      try {
        setLoading(true);
        if (import.meta.env.DEV) {
          const localSession = getLocalTestSession();
          if (localSession) {
            setSession(localSession.session);
            setUser(localSession.user);
            authCache.setVerificationValid(localSession.user.id);
            return;
          }
        }

        const { data } = await supabase.auth.getSession();
        
        if (data.session) {
          setSession(data.session);
          setUser(data.session.user);
        }
      } catch (error) {
        console.error("Error getting session:", error);
      } finally {
        setSessionChecked(true);
        setLoading(false);
      }
    };

    getSession();

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
      console.log('=== AUTH STATE CHANGE ===', { event, hasSession: !!newSession });
      
      if (newSession) {
        setSession(newSession);
        setUser(newSession.user);
      } else if (!isLocalTestSessionActive() || event === 'SIGNED_OUT') {
        setSession(null);
        setUser(null);
      }
      
      if (event === 'SIGNED_OUT') {
        setSession(null);
        setUser(null);
        // Limpa cache quando usuario faz logout
        authCache.invalidateCache();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Verify session is still valid with Supabase (otimizado)
  const verifySession = async () => {
    try {
      if (isLocalTestSessionActive(user)) return true;
      if (!session) return false;
      
      const { data, error } = await supabase.auth.getUser();
      
      if (error || !data.user) {
        // Session is invalid, reset state
        console.log('=== AUTH - SESSÃO INVÁLIDA ===', { error: error?.message });
        setUser(null);
        setSession(null);
        return false;
      }
      
      return true;
    } catch (error) {
      console.error("Error verifying session:", error);
      return false;
    }
  };

  // Resend verification email
  const resendVerificationEmail = async (email?: string) => {
    try {
      const emailToUse = email || user?.email;
      
      if (!emailToUse) {
        toast.error("Email não encontrado");
        return false;
      }

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: emailToUse,
      });

      if (error) {
        toast.error(`Erro ao reenviar email: ${error.message}`);
        return false;
      }

      toast.success("Email de verificação enviado");
      return true;
    } catch (error) {
      console.error("Error resending verification email:", error);
      return false;
    }
  };

  // Verify email from token
  const verifyEmail = async (token: string) => {
    try {
      const { error } = await supabase.auth.verifyOtp({
        token_hash: token,
        type: 'email',
      });

      if (error) {
        toast.error(`Erro de verificação: ${error.message}`);
        return false;
      }

      toast.success("Email verificado com sucesso");
      return true;
    } catch (error) {
      console.error("Error verifying email:", error);
      return false;
    }
  };

  // Sign in with email and password
  const signIn = async (email: string, password: string) => {
    try {
      setLoginAttempts(prev => prev + 1);

      if (
        import.meta.env.DEV &&
        email.trim().toLowerCase() === LOCAL_TEST_EMAIL &&
        password === LOCAL_TEST_PASSWORD
      ) {
        const local = saveLocalTestSession();
        setUser(local.user);
        setSession(local.session);
        authCache.setVerificationValid(local.user.id);
        toast.success("Login de teste realizado com sucesso");
        return local;
      }
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        let errorMessage = "Falha no login";
        
        // Check for 401 or 400 errors that might indicate wrong credentials
        if (error.message.includes("Invalid login") || 
            error.message.includes("Invalid credentials")) {
          errorMessage = "Email ou senha incorretos";
        } else if (error.message.includes("Email not confirmed")) {
          errorMessage = "Email não confirmado. Verifique sua caixa de entrada";
        } else {
          errorMessage = error.message;
        }
        
        toast.error(errorMessage);
        return { error: errorMessage };
      }

      setUser(data.user);
      setSession(data.session);
      
      // Marca como verificado no cache ao fazer login
      if (data.user) {
        authCache.setVerificationValid(data.user.id);
      }
      
      toast.success("Login realizado com sucesso");
      return data;
    } catch (error: unknown) {
      const message = getErrorMessage(error, "Erro ao fazer login");
      toast.error(`Erro no login: ${message}`);
      return { error: message };
    }
  };

  // Sign up with email and password
  const signUp = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
        },
      });

      if (error) {
        toast.error(`Erro no cadastro: ${error.message}`);
        return { error: error.message };
      }

      if (data.user && data.user.identities && data.user.identities.length === 0) {
        toast.error("Email já está em uso");
        return { error: "Email already in use" };
      }

      toast.success("Cadastro realizado! Verifique seu email para confirmar.");
      return data;
    } catch (error: unknown) {
      const message = getErrorMessage(error, "Erro ao cadastrar");
      toast.error(`Erro no cadastro: ${message}`);
      return { error: message };
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      if (isLocalTestSessionActive(user)) {
        clearLocalTestSession();
        authCache.invalidateCache();
        setUser(null);
        setSession(null);
        toast.success("Desconectado com sucesso");
        return;
      }

      // Limpa cache antes do logout
      clearLocalTestSession();
      authCache.invalidateCache();
      
      await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      toast.success("Desconectado com sucesso");
    } catch (error: unknown) {
      toast.error(`Erro ao desconectar: ${getErrorMessage(error)}`);
    }
  };

  // Reset password (request password reset email)
  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth?recovery=true`,
      });

      if (error) {
        toast.error(`Erro ao solicitar redefinição de senha: ${error.message}`);
        return { success: false, error: error.message };
      }

      toast.success("Email de redefinição de senha enviado");
      return { success: true };
    } catch (error: unknown) {
      const message = getErrorMessage(error);
      toast.error(`Erro ao solicitar redefinição de senha: ${message}`);
      return { success: false, error: message };
    }
  };

  // Update password (after reset)
  const updatePassword = async (newPassword: string) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        toast.error(`Erro ao atualizar senha: ${error.message}`);
        return { success: false, error: error.message };
      }

      setIsPasswordRecoveryMode(false);
      toast.success("Senha atualizada com sucesso");
      return { success: true };
    } catch (error: unknown) {
      const message = getErrorMessage(error);
      toast.error(`Erro ao atualizar senha: ${message}`);
      return { success: false, error: message };
    }
  };

  // Reset app data
  const resetAppData = async () => {
    // Implement local storage and IndexedDB clearing functionality
    try {
      // Clear localStorage
      localStorage.clear();
      
      // Clear IndexedDB (inclui o banco real constroShopDB)
      const dbsToDelete = ['constroShopDB', 'offlineCache', 'syncQueue', 'customerData'];
      
      for (const dbName of dbsToDelete) {
        try {
          indexedDB.deleteDatabase(dbName);
        } catch (err) {
          console.error(`Failed to delete database ${dbName}:`, err);
        }
      }
      
      toast.success("Dados da aplicação reiniciados");
    } catch (error) {
      console.error("Error resetting app data:", error);
      toast.error("Falha ao reiniciar dados da aplicação");
      throw error;
    }
  };

  const value = {
    user,
    session,
    loading,
    sessionChecked,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    resetAppData,
    isPasswordRecoveryMode,
    setIsPasswordRecoveryMode,
    verifyEmail,
    resendVerificationEmail,
    verifySession,
    loginAttempts,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
