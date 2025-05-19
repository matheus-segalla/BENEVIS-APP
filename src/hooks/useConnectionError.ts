
import { useState, useCallback, useEffect, useRef } from "react";
import { testSupabaseConnection } from "@/integrations/supabase/connectionManager";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

type RetryConfig = {
  maxRetries: number;
  initialDelay: number;
  maxDelay: number;
};

const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 5,
  initialDelay: 1000, // 1 second
  maxDelay: 30000, // 30 seconds max
};

export const useConnectionError = (config: Partial<RetryConfig> = {}) => {
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  
  // Combine default config with any user settings
  const retryConfig = {
    ...DEFAULT_RETRY_CONFIG,
    ...config
  };
  
  // Use ref to track if a retry is scheduled
  const retryTimeoutRef = useRef<number | null>(null);
  
  // Clean up any scheduled retries when unmounting
  useEffect(() => {
    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, []);

  // Calculate delay with exponential backoff
  const getRetryDelay = useCallback((attempt: number) => {
    const delay = Math.min(
      retryConfig.initialDelay * Math.pow(2, attempt),
      retryConfig.maxDelay
    );
    
    // Add some jitter to prevent synchronized retries
    return delay + Math.random() * 1000;
  }, [retryConfig]);

  // Function to check if the current error might be auth-related
  const isAuthError = useCallback((error: Error | string): boolean => {
    const message = typeof error === 'string' ? error : error.message;
    
    // Common authentication error indicators
    const authErrorKeywords = [
      'auth',
      'jwt',
      'token',
      'unauthorized',
      'not authorized',
      'permission',
      'autenticação',
      'não autorizado',
      'permissão'
    ];
    
    return authErrorKeywords.some(keyword => 
      message.toLowerCase().includes(keyword.toLowerCase())
    );
  }, []);

  // Helper to redirect to auth page
  const redirectToAuth = useCallback(() => {
    // Clear any auth-related data from storage
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
        localStorage.removeItem(key);
      }
    });
    
    // Force logout
    try {
      supabase.auth.signOut({ scope: 'global' });
    } catch (e) {
      console.error("Error during force logout:", e);
    }
    
    // Redirect to auth page
    window.location.href = '/auth';
  }, []);

  // Function to retry connection
  const retryInitialDataLoad = useCallback(async () => {
    if (isRetrying) return;
    
    setIsRetrying(true);
    
    try {
      console.log(`Retry attempt ${retryCount + 1}/${retryConfig.maxRetries}`);
      
      // Clear any previous error state
      setHasError(false);
      
      // Force a connection check
      const isConnected = await testSupabaseConnection(true);
      
      if (!isConnected) {
        throw new Error("Falha na conexão com o banco de dados");
      }
      
      // Wait a bit to ensure connection is established
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Check if there was an authentication session
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        toast.error("Sessão de autenticação expirada ou inválida");
        redirectToAuth();
        return;
      }
      
      // Reset retry count on success
      setRetryCount(0);
      
      // Reload page to restart the data loading process
      window.location.reload();
    } catch (error) {
      console.error("Error retrying initial data load:", error);
      
      const errorMsg = error instanceof Error ? error.message : String(error);
      setHasError(true);
      setErrorMessage(errorMsg);
      
      // Check if it's an authentication-related error
      if (isAuthError(errorMsg)) {
        toast.error("Problema de autenticação detectado. Redirecionando para o login...");
        redirectToAuth();
        return;
      }
      
      // Increment retry count
      const nextRetryCount = retryCount + 1;
      setRetryCount(nextRetryCount);
      
      // Schedule automatic retry if we haven't hit max retries
      if (nextRetryCount < retryConfig.maxRetries) {
        const delay = getRetryDelay(nextRetryCount);
        
        console.log(`Scheduling next retry in ${Math.round(delay / 1000)}s`);
        
        // Clear any existing timeout
        if (retryTimeoutRef.current) {
          clearTimeout(retryTimeoutRef.current);
        }
        
        // Schedule next retry
        retryTimeoutRef.current = window.setTimeout(() => {
          retryInitialDataLoad();
        }, delay) as unknown as number;
      } else {
        toast.error("Não foi possível reconectar após várias tentativas", {
          description: "Por favor, verifique sua conexão ou tente novamente mais tarde."
        });
      }
    } finally {
      setIsRetrying(false);
    }
  }, [isRetrying, retryCount, retryConfig.maxRetries, getRetryDelay, isAuthError, redirectToAuth]);

  return {
    hasError,
    setHasError,
    errorMessage,
    setErrorMessage,
    retryCount,
    setRetryCount,
    isRetrying,
    retryInitialDataLoad,
    // Add a reset function to manually clear the error state
    resetErrorState: () => {
      setHasError(false);
      setErrorMessage("");
      setRetryCount(0);
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
        retryTimeoutRef.current = null;
      }
    }
  };
};
