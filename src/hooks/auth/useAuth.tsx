
import { useCallback, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuthState } from "./useAuthState";
import { useAuthOperations } from "./useAuthOperations";
import { useAuthInitialization } from "./useAuthInitialization";
import { isInRouterContext, cleanupAuthState } from "@/utils/authUtils";

// Check if we're in a Router context
const routerAvailable = isInRouterContext();

export const useAuth = () => {
  // Get all auth state from useAuthState
  const authState = useAuthState();
  const {
    user, 
    setUser,
    session,
    setSession,
    loading,
    setLoading,
    loginAttempts,
    isTemporarilyLocked,
    setLoginAttempts,
    temporaryLockUntil,
    setTemporaryLockUntil,
    isAuthInitialized,
    setIsAuthInitialized
  } = authState;
  
  // Use navigate and location only if in Router context
  const navigate = routerAvailable ? useNavigate() : null;
  const location = routerAvailable ? useLocation() : null;
  
  // Effect to cleanup stale auth tokens on component mount
  useEffect(() => {
    // Se estivermos na página de autenticação, sempre limpar tokens antigos
    if (location?.pathname === '/auth') {
      console.log("Em página de auth, limpando tokens antigos");
      cleanupAuthState();
    }
  }, [location?.pathname]);
  
  // Create signOut function that can be passed to other hooks
  const signOut = useCallback(async () => {
    try {
      // Limpar estado de autenticação
      cleanupAuthState();
      
      // Usar window.location para garantir recarregamento completo
      window.location.href = "/auth";
      toast.success("Logout realizado com sucesso!");
    } catch (error: any) {
      console.error("Erro no logout:", error);
      toast.error("Erro ao fazer logout");
    }
  }, []);
  
  // Get auth operations
  const authOperations = useAuthOperations({
    user,
    setLoginAttempts,
    loginAttempts,
    setTemporaryLockUntil,
    temporaryLockUntil,
    isTemporarilyLocked,
    navigate
  });
  
  // Initialize auth listeners
  useAuthInitialization({
    user,
    setUser,
    setSession,
    setLoading,
    isAuthInitialized,
    setIsAuthInitialized,
    signOut
  });

  return {
    user,
    session,
    loading,
    signIn: authOperations.signIn,
    signUp: authOperations.signUp,
    signOut: authOperations.signOut,
    resendVerificationEmail: authOperations.resendVerificationEmail,
    setupMFA: authOperations.setupMFA,
    isTemporarilyLocked,
    loginAttempts
  };
};
