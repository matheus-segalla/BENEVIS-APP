
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export const useInitialSessionCheck = () => {
  const [initialSessionCheck, setInitialSessionCheck] = useState<{
    loading: boolean;
    hasSession: boolean;
  }>({
    loading: true,
    hasSession: false
  });

  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      try {
        console.log("Verificando sessão inicial...");
        const { data } = await supabase.auth.getSession();
        const hasValidSession = !!data.session;
        
        console.log("Sessão inicial:", hasValidSession ? "Encontrada" : "Não encontrada");
        
        setInitialSessionCheck({
          loading: false,
          hasSession: hasValidSession
        });
      } catch (error) {
        console.error("Erro ao verificar sessão:", error);
        setInitialSessionCheck({
          loading: false,
          hasSession: false
        });
      }
    };
    
    checkSession();
  }, []);

  return {
    initialSessionCheck,
    isRedirecting,
    setIsRedirecting
  };
};
