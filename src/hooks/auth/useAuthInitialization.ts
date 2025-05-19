
import { useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AUTHORIZED_EMAIL, logSecurityEvent } from "@/utils/authUtils";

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
    console.log("Configurando listeners de autenticação...");
    
    // Configurar listener de estado de autenticação PRIMEIRO
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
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
          setSession(currentSession);
          setUser(currentSession?.user ?? null);
          setLoading(false);
        }
      }
    );

    // DEPOIS verificar sessão existente
    const checkExistingSession = async () => {
      try {
        const { data: { session: existingSession } } = await supabase.auth.getSession();
        
        console.log("Verificando sessão existente:", existingSession ? "Encontrada" : "Não encontrada");
        
        if (isMounted) {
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
        }
      } catch (error) {
        console.error("Erro ao verificar sessão:", error);
        if (isMounted) {
          setLoading(false);
          setIsAuthInitialized(true);
        }
      }
    };
    
    checkExistingSession();

    return () => {
      console.log("Desmontando hooks de autenticação");
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [isAuthInitialized, setIsAuthInitialized, setLoading, setSession, setUser, user, signOut]);
};
