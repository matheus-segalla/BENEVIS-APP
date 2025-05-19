
import React, { useState, useEffect } from "react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type AuthProviderProps = {
  children: React.ReactNode;
  onAuthenticated: (isAuth: boolean) => void;
};

export const AuthProvider = ({ children, onAuthenticated }: AuthProviderProps) => {
  // Check if user is authenticated
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isInitialAuthCheckComplete, setIsInitialAuthCheckComplete] = useState(false);
  const [checkCount, setCheckCount] = useState(0);
  
  // Initial auth check
  useEffect(() => {
    const checkAuth = async () => {
      try {
        console.log("AuthProvider: Verificando autenticação inicial");
        
        // Set a timeout to prevent hanging
        const timeoutId = setTimeout(() => {
          console.warn("Auth check timed out, assuming not authenticated");
          setIsAuthenticated(false);
          setIsInitialAuthCheckComplete(true);
          onAuthenticated(false);
        }, 10000);
        
        const { data } = await supabase.auth.getSession();
        
        // Clear the timeout since we got a response
        clearTimeout(timeoutId);
        
        const hasSession = !!data.session;
        console.log("AuthProvider: Status de autenticação:", hasSession ? "Autenticado" : "Não autenticado");
        
        if (hasSession) {
          // Check if token is still valid by making a simple request
          try {
            const { error: testError } = await supabase.from('products').select('count(*)', { count: 'exact', head: true });
            
            if (testError) {
              console.error("Auth test request failed, session may be invalid:", testError);
              
              // If this is an auth error, clear localStorage and mark as not authenticated
              if (testError.message.includes('JWT') || testError.message.includes('auth')) {
                console.warn("Clearing invalid auth tokens");
                Object.keys(localStorage).forEach((key) => {
                  if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
                    localStorage.removeItem(key);
                  }
                });
                
                setIsAuthenticated(false);
                toast.error("Sua sessão expirou. Por favor, faça login novamente.");
              } else {
                // Not an auth error, so user is still authenticated
                setIsAuthenticated(hasSession);
              }
            } else {
              // Request succeeded, user is authenticated
              setIsAuthenticated(hasSession);
            }
          } catch (error) {
            console.error("Error testing auth:", error);
            // Assume authenticated but with connection issues
            setIsAuthenticated(hasSession);
          }
        } else {
          setIsAuthenticated(false);
        }
        
        setIsInitialAuthCheckComplete(true);
        onAuthenticated(hasSession);
      } catch (error) {
        console.error("Error checking auth:", error);
        // In case of error, assume not authenticated
        setIsAuthenticated(false);
        setIsInitialAuthCheckComplete(true);
        onAuthenticated(false);
      } finally {
        setCheckCount(prevCount => prevCount + 1);
      }
    };
    
    checkAuth();
  }, [onAuthenticated, checkCount]);
  
  // Auth state listener
  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        try {
          console.log("AuthProvider: Evento de autenticação:", event);
          const newAuthState = !!session;
          
          if (event === 'SIGNED_OUT') {
            // Clear all auth tokens
            Object.keys(localStorage).forEach((key) => {
              if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
                localStorage.removeItem(key);
              }
            });
          }
          
          setIsAuthenticated(newAuthState);
          onAuthenticated(newAuthState);
        } catch (error) {
          console.error("Error in auth state change:", error);
          // In case of error, don't change the auth state
        }
      }
    );
    
    return () => {
      subscription.unsubscribe();
    };
  }, [onAuthenticated]);
  
  // If initial auth check fails, retry a few times
  useEffect(() => {
    if (!isInitialAuthCheckComplete && checkCount < 3) {
      const retryTimeout = setTimeout(() => {
        console.log(`Retrying auth check (attempt ${checkCount + 1})...`);
        setCheckCount(prevCount => prevCount + 1);
      }, 3000);
      
      return () => clearTimeout(retryTimeout);
    }
  }, [isInitialAuthCheckComplete, checkCount]);
  
  // Only proceed after initial auth check is complete
  if (!isInitialAuthCheckComplete) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <LoadingSpinner size={48} className="mb-4" />
          <p className="text-lg font-medium text-gray-700">Verificando autenticação...</p>
          {checkCount > 0 && (
            <p className="text-sm text-gray-500 mt-2">
              Tentativa {checkCount + 1}...
            </p>
          )}
        </div>
      </div>
    );
  }
  
  return <>{children}</>;
};
