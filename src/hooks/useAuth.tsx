
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { User, Session, AuthError } from "@supabase/supabase-js";

// Define a type for weak password detection
type WeakPassword = {
  isWeak: boolean;
  message: string;
};

// Create a context for auth
type AuthContextType = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  sessionChecked: boolean;
  signIn: (email: string, password: string) => Promise<{ user: User; session: Session; weakPassword?: WeakPassword } | { error: AuthError | Error }>;
  signUp: (email: string, password: string) => Promise<{ user: User | null; session: Session | null } | { error: AuthError | Error }>;
  signOut: () => Promise<void>;
  verifySession: () => Promise<boolean>;
  verifyEmailOTP: (email: string, token: string) => Promise<boolean>;
  resendVerificationEmail: (email: string) => Promise<{ error: Error | null }>;
  resetPassword: (accessToken: string, newPassword: string) => Promise<{ success: boolean; error: string | null }>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; error: string | null }>;
  toggleMFA: (enable: boolean) => Promise<boolean>;
  setupMFA: () => Promise<void>;
  loginAttempts: number;
  isTemporarilyLocked: boolean;
  resetAppData?: () => Promise<void>;
};

// Create the context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Create the provider component
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);

  const navigate = useNavigate();
  const location = useLocation();

  // Computed property for locked state
  const isTemporarilyLocked = loginAttempts >= 5;

  // Function to handle authentication state changes
  useEffect(() => {
    const setupAuthListener = async () => {
      // Get initial session
      const { data: { session: initialSession } } = await supabase.auth.getSession();
      setSession(initialSession);
      setUser(initialSession?.user || null);

      // Set up auth state change listener
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, updatedSession) => {
          console.log("Auth state change:", event, updatedSession ? "Session exists" : "No session");
          
          setSession(updatedSession);
          setUser(updatedSession?.user || null);
          
          if (event === "SIGNED_IN") {
            // User has signed in
            if (location.pathname === "/auth") {
              // Redirect to home page or previous page
              const { from } = location.state as { from?: { pathname: string } } || {};
              const redirectTo = from ? from.pathname : "/";
              navigate(redirectTo, { replace: true });
            }
          }
          
          if (event === "SIGNED_OUT") {
            // User has signed out - redirect to login
            navigate("/auth", { replace: true });
          }
        }
      );

      // Cleanup on unmount
      setLoading(false);
      setSessionChecked(true);
      return () => {
        subscription?.unsubscribe();
      };
    };

    setupAuthListener();
  }, [navigate, location]);

  // Sign in with email and password
  const signIn = async (email: string, password: string) => {
    setLoginAttempts(prev => prev + 1);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        console.error("Login error:", error);
        
        // Check if error is related to unverified email
        const isUnverifiedEmail = 
          error.message?.includes("Email not confirmed") || 
          error.message?.includes("não confirmado");

        // Special handling for unverified email
        if (isUnverifiedEmail) {
          // Using the proper method for Supabase v2
          const { error: resendError } = await supabase.auth.resendOtp({
            email,
            type: 'signup'
          });
          
          if (!resendError) {
            toast.info("Email de verificação reenviado!", { 
              description: "Por favor, verifique sua caixa de entrada."
            });
          }
        }
        
        // Handle password analysis for weak passwords
        const weakPasswordCheck: WeakPassword | undefined = undefined;
        
        return { error };
      }
      
      // Reset login attempts on successful login
      setLoginAttempts(0);
      
      // Check for weak password
      const weakPasswordCheck: WeakPassword | undefined = undefined;
      
      return { 
        user: data.user, 
        session: data.session, 
        ...(weakPasswordCheck && { weakPassword: weakPasswordCheck }) 
      };
      
    } catch (error) {
      console.error("Unexpected login error:", error);
      return { error: error as Error };
    }
  };

  // Sign up with email and password
  const signUp = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        console.error("Signup error:", error);
        return { error };
      }

      return { user: data.user, session: data.session };
    } catch (error) {
      console.error("Unexpected signup error:", error);
      return { error: error as Error };
    }
  };

  // Sign out
  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    navigate("/auth", { replace: true });
  };

  // Verify current session
  const verifySession = async () => {
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      
      if (!currentSession) {
        // No active session
        if (user) {
          // We had a user but no session, so log them out
          setUser(null);
          setSession(null);
          return false;
        }
        return false;
      }
      
      // Session exists, verify token
      const { error } = await supabase.auth.refreshSession();
      
      if (error) {
        console.error("Session verification failed:", error);
        if (error.message.includes('expired') || error.message === 'Unauthorized') {
          await signOut();
        }
        return false;
      }
      
      return true;
    } catch (error) {
      console.error("Session verification error:", error);
      return false;
    }
  };

  // Verify email OTP
  const verifyEmailOTP = async (email: string, token: string) => {
    try {
      const { error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: 'email'
      });
      
      if (error) {
        console.error("Email verification error:", error);
        return false;
      }
      
      return true;
    } catch (error) {
      console.error("Email verification error:", error);
      return false;
    }
  };

  // Resend verification email
  const resendVerificationEmail = async (email: string) => {
    try {
      // Using the proper method for Supabase v2
      const { error } = await supabase.auth.resendOtp({
        email,
        type: 'signup'
      });
      
      return { error };
    } catch (error) {
      console.error("Error resending verification email:", error);
      return { error: error as Error };
    }
  };

  // Request password reset
  const requestPasswordReset = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      
      if (error) {
        return { 
          success: false, 
          error: error.message 
        };
      }
      
      return { 
        success: true, 
        error: null 
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      return { 
        success: false, 
        error: errorMessage 
      };
    }
  };

  // Reset password using access token
  const resetPassword = async (accessToken: string, newPassword: string) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });
      
      if (error) {
        return { 
          success: false, 
          error: error.message 
        };
      }
      
      return { 
        success: true, 
        error: null 
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      return { 
        success: false, 
        error: errorMessage 
      };
    }
  };

  // Toggle MFA
  const toggleMFA = async (enable: boolean) => {
    try {
      if (enable) {
        // Logic to enable MFA
        // Placeholder for future MFA implementation
      } else {
        // Logic to disable MFA
        // Placeholder for future MFA implementation
      }
      return true;
    } catch (error) {
      console.error("Error toggling MFA:", error);
      return false;
    }
  };

  // Setup MFA
  const setupMFA = async () => {
    try {
      // Navigate to MFA setup page
      navigate("/auth/mfa");
    } catch (error) {
      console.error("Error navigating to MFA setup:", error);
    }
  };

  // Reset app data (for the OfflineBanner component)
  const resetAppData = async () => {
    try {
      // Placeholder for resetting app data
      console.log("Resetting app data...");
      // In a real implementation, this would clear local storage, IndexedDB, etc.
      return;
    } catch (error) {
      console.error("Error resetting app data:", error);
    }
  };

  // Provide the auth context value
  const value = {
    user,
    session,
    loading,
    sessionChecked,
    signIn,
    signUp,
    signOut,
    verifySession,
    verifyEmailOTP,
    resendVerificationEmail,
    resetPassword,
    requestPasswordReset,
    toggleMFA,
    setupMFA,
    loginAttempts,
    isTemporarilyLocked,
    resetAppData
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Create a hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
