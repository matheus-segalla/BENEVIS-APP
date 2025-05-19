
import { useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AUTHORIZED_EMAIL, logSecurityEvent, cleanupAuthState } from "@/utils/authUtils";

export const useAuthInitialization = ({
  user,
  setUser,
  setSession,
  setLoading,
  isAuthInitialized,
  setIsAuthInitialized,
  signOut
}: any) => {
  
  // Verificação periódica de autorização
  useEffect(() => {
    if (!user) return;
    
    const checkAuthorization = () => {
      if (user.email !== AUTHORIZED_EMAIL) {
        logSecurityEvent('unauthorized_access_attempt', { email: user.email });
        signOut(); // Forçar logout se o email não estiver autorizado
        toast.error("Acesso não autorizado. Você foi desconectado.");
      }
    };
    
    // Verificar imediatamente e depois a cada 5 minutos
    checkAuthorization();
    const interval = setInterval(checkAuthorization, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [user, signOut]);

  useEffect(() => {
    if (isAuthInitialized) return; // Only run once
    
    let isMounted = true;
    let authTimeout: number | undefined;
    console.log("Configurando listeners de autenticação...");
    
    // Configurar um timeout geral para garantir que não ficamos presos na tela de carregamento
    authTimeout = window.setTimeout(() => {
      if (isMounted && !isAuthInitialized) {
        console.log("Timeout de inicialização de autenticação atingido");
        setLoading(false);
        setIsAuthInitialized(true);
        cleanupAuthState(); // Limpar estado para garantir uma inicialização limpa na próxima vez
      }
    }, 10000); // 10 segundos de timeout máximo
    
    // Criar um novo AbortController para esta operação
    const abortController = new AbortController();
    
    // Configurar listener de estado de autenticação PRIMEIRO
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        if (abortController.signal.aborted) return;
        
        console.log("Evento de autenticação:", event);
        
        if (event === 'SIGNED_IN' && currentSession?.user) {
          console.log("Usuário conectado:", currentSession.user.email);
          
          if (currentSession.user.email !== AUTHORIZED_EMAIL) {
            logSecurityEvent('unauthorized_sign_in', { email: currentSession.user.email });
            // Forçar logout imediato
            setTimeout(() => signOut(), 0);
            return;
          } else {
            logSecurityEvent('successful_sign_in', { email: currentSession.user.email });
          }
        } else if (event === 'SIGNED_OUT') {
          console.log("Usuário desconectado");
          logSecurityEvent('sign_out', { userId: user?.id });
        }
        
        if (isMounted) {
          // Use setTimeout para evitar possíveis problemas de renderização
          setTimeout(() => {
            if (!isMounted) return;
            
            setSession(currentSession);
            setUser(currentSession?.user ?? null);
            setLoading(false);
            
            // Marcar inicialização como concluída depois que processarmos o primeiro evento
            if (!isAuthInitialized && (event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'SIGNED_OUT')) {
              setIsAuthInitialized(true);
              if (authTimeout) {
                clearTimeout(authTimeout);
              }
            }
          }, 0);
        }
      }
    );

    // DEPOIS verificar sessão existente - com timeout de segurança
    let sessionCheckTimeout: number | undefined;
    
    const checkExistingSession = async () => {
      try {
        // Add timeout for getSession to prevent hanging
        sessionCheckTimeout = window.setTimeout(() => {
          if (isMounted && !isAuthInitialized) {
            console.warn("getSession timeout - continuing initialization anyway");
            setLoading(false);
            setIsAuthInitialized(true);
          }
        }, 5000);
        
        // Verificar se o request foi abortado
        if (abortController.signal.aborted) return;
        
        const { data: { session: existingSession } } = await supabase.auth.getSession();
        
        if (sessionCheckTimeout) {
          clearTimeout(sessionCheckTimeout);
          sessionCheckTimeout = undefined;
        }
        
        // Verificar se o request foi abortado após a chamada
        if (abortController.signal.aborted) return;
        
        console.log("Verificando sessão existente:", existingSession ? "Encontrada" : "Não encontrada");
        
        if (isMounted) {
          // Use setTimeout para evitar possíveis problemas de renderização
          setTimeout(() => {
            if (!isMounted) return;
            
            setSession(existingSession);
            setUser(existingSession?.user ?? null);
            setLoading(false);
            
            // Verificar se o usuário existente está autorizado
            if (existingSession?.user && existingSession.user.email !== AUTHORIZED_EMAIL) {
              console.log("Usuário não autorizado encontrado na sessão existente");
              logSecurityEvent('unauthorized_session_detected', { email: existingSession.user.email });
              signOut(); // Forçar logout se não estiver autorizado
            }
            
            setIsAuthInitialized(true);
            
            // Clear the main timeout since we've completed initialization
            if (authTimeout) {
              clearTimeout(authTimeout);
            }
          }, 0);
        }
      } catch (error) {
        console.error("Erro ao verificar sessão:", error);
        if (isMounted) {
          setLoading(false);
          setIsAuthInitialized(true);
          
          // Clear timeouts
          if (sessionCheckTimeout) {
            clearTimeout(sessionCheckTimeout);
          }
          if (authTimeout) {
            clearTimeout(authTimeout);
          }
        }
      }
    };
    
    checkExistingSession();

    return () => {
      console.log("Desmontando hooks de autenticação");
      isMounted = false;
      
      // Abortar qualquer operação pendente
      abortController.abort();
      
      // Clear all timeouts
      if (authTimeout) {
        clearTimeout(authTimeout);
      }
      if (sessionCheckTimeout) {
        clearTimeout(sessionCheckTimeout);
      }
      
      subscription.unsubscribe();
    };
  }, [isAuthInitialized, setIsAuthInitialized, setLoading, setSession, setUser, user, signOut]);
};
