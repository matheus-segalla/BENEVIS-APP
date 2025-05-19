
import React, { useState, useEffect } from "react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { supabase } from "@/integrations/supabase/client";

type AuthProviderProps = {
  children: React.ReactNode;
  onAuthenticated: (isAuth: boolean) => void;
};

export const AuthProvider = ({ children, onAuthenticated }: AuthProviderProps) => {
  // Check if user is authenticated
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isInitialAuthCheckComplete, setIsInitialAuthCheckComplete] = useState(false);
  
  // Initial auth check
  useEffect(() => {
    const checkAuth = async () => {
      try {
        console.log("AuthProvider: Verificando autenticação inicial");
        const { data } = await supabase.auth.getSession();
        const hasSession = !!data.session;
        console.log("AuthProvider: Status de autenticação:", hasSession ? "Autenticado" : "Não autenticado");
        setIsAuthenticated(hasSession);
        setIsInitialAuthCheckComplete(true);
        onAuthenticated(hasSession);
      } catch (error) {
        console.error("Error checking auth:", error);
        // In case of error, assume not authenticated
        setIsAuthenticated(false);
        setIsInitialAuthCheckComplete(true);
        onAuthenticated(false);
      }
    };
    
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        try {
          console.log("AuthProvider: Evento de autenticação:", event);
          const newAuthState = !!session;
          setIsAuthenticated(newAuthState);
          onAuthenticated(newAuthState);
        } catch (error) {
          console.error("Error in auth state change:", error);
          // In case of error, don't change the auth state
        }
      }
    );
    
    checkAuth();
    
    return () => {
      subscription.unsubscribe();
    };
  }, [onAuthenticated]);
  
  // Only proceed after initial auth check is complete
  if (!isInitialAuthCheckComplete) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <LoadingSpinner size={48} className="mb-4" />
          <p className="text-lg font-medium text-gray-700">Verificando autenticação...</p>
        </div>
      </div>
    );
  }
  
  return <>{children}</>;
};
