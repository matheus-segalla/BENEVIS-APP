
import { useState, useCallback } from "react";
import { testSupabaseConnection } from "@/integrations/supabase/connectionManager";
import { toast } from "sonner";

export const useConnectionError = () => {
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);

  const retryInitialDataLoad = useCallback(async () => {
    if (isRetrying) return;
    
    setIsRetrying(true);
    setHasError(false);
    
    try {
      // Force a connection check
      await testSupabaseConnection(true);
      
      // Wait a bit to ensure connection is established
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Reload page to restart the data loading process
      window.location.reload();
    } catch (error) {
      console.error("Error retrying initial data load:", error);
      setHasError(true);
      setErrorMessage("Falha ao tentar recarregar dados");
      setRetryCount(prev => prev + 1);
    } finally {
      setIsRetrying(false);
    }
  }, [isRetrying]);

  return {
    hasError,
    setHasError,
    errorMessage,
    setErrorMessage,
    retryCount,
    setRetryCount,
    isRetrying,
    retryInitialDataLoad
  };
};
