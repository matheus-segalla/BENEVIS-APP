
import { useState, useEffect, createContext, useContext } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

type User = {
  id: string;
  email: string;
  factors?: any;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resendVerificationEmail: (email: string) => Promise<void>;
  setupMFA: () => Promise<undefined>;
  isTemporarilyLocked: boolean;
  loginAttempts: number;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isTemporarilyLocked, setIsTemporarilyLocked] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const getUser = async () => {
      setLoading(true);
      try {
        const { data } = await supabase.auth.getUser();
        if (data?.user) {
          setUser({
            id: data.user.id,
            email: data.user.email || "",
            factors: data.user.factors,
          });
        }
      } catch (error) {
        console.error("Error getting user:", error);
      } finally {
        setLoading(false);
      }
    };

    getUser();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_IN" && session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email || "",
            factors: session.user.factors,
          });
        } else if (event === "SIGNED_OUT") {
          setUser(null);
        }
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      // Check if account is locked
      if (isTemporarilyLocked) {
        throw new Error("Conta temporariamente bloqueada. Tente novamente mais tarde.");
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // Increment login attempts on failure
        const newAttempts = loginAttempts + 1;
        setLoginAttempts(newAttempts);
        
        // Lock account after 5 failed attempts
        if (newAttempts >= 5) {
          setIsTemporarilyLocked(true);
          setTimeout(() => {
            setIsTemporarilyLocked(false);
            setLoginAttempts(0);
          }, 5 * 60 * 1000); // 5 minutes
        }
        
        throw error;
      }

      // Reset login attempts on success
      setLoginAttempts(0);
      
      // Check if email is verified
      if (data?.user && !data.user.email_confirmed_at) {
        await supabase.auth.signOut();
        throw new Error("Email não confirmado. Verifique sua caixa de entrada.");
      }
      
      toast.success("Login realizado com sucesso!");
    } catch (error: any) {
      console.error("Error signing in:", error);
      throw new Error(error.message || "Erro ao fazer login");
    }
  };

  const signUp = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
        },
      });

      if (error) throw error;
    } catch (error: any) {
      console.error("Error signing up:", error);
      throw new Error(error.message || "Erro ao cadastrar");
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      navigate("/auth");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const resendVerificationEmail = async (email: string) => {
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
      });

      if (error) throw error;
    } catch (error: any) {
      console.error("Error resending verification email:", error);
      throw new Error(error.message || "Erro ao reenviar email de verificação");
    }
  };

  const setupMFA = async () => {
    // Instead of implementing MFA setup, just return undefined
    return undefined;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUp,
        signOut,
        resendVerificationEmail,
        setupMFA,
        isTemporarilyLocked,
        loginAttempts,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
