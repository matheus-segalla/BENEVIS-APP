
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AUTHORIZED_EMAIL, cleanupAuthState, logSecurityEvent } from "@/utils/authUtils";

export const useSignIn = ({
  loginAttempts,
  setLoginAttempts,
  temporaryLockUntil,
  isTemporarilyLocked,
  setTemporaryLockUntil,
  navigate
}: any) => {
  const signIn = async (email: string, password: string) => {
    console.log("Tentativa de login:", email);
    
    // Impedir login se temporariamente bloqueado
    if (isTemporarilyLocked) {
      const waitMinutes = Math.ceil((temporaryLockUntil.getTime() - new Date().getTime()) / 60000);
      throw new Error(`Tentativas excedidas. Tente novamente em ${waitMinutes} minutos.`);
    }
    
    // Verificar se o email está autorizado
    if (email.toLowerCase() !== AUTHORIZED_EMAIL.toLowerCase()) {
      logSecurityEvent('unauthorized_login_attempt', { email });
      
      // Incrementar tentativas de login e potencialmente bloquear a conta
      const newAttempts = loginAttempts + 1;
      setLoginAttempts(newAttempts);
      
      if (newAttempts >= 5) {
        const lockUntil = new Date(new Date().getTime() + 30 * 60 * 1000); // 30 minutos
        setTemporaryLockUntil(lockUntil);
        throw new Error("Múltiplas tentativas detectadas. Acesso temporariamente bloqueado.");
      }
      
      throw new Error("Este email não está autorizado a acessar o sistema");
    }

    // Limpar estado de autenticação existente e tentar logout global
    cleanupAuthState();
    try {
      console.log("Realizando logout global antes do login...");
      await supabase.auth.signOut({ scope: 'global' });
    } catch (error) {
      // Continuar mesmo se isso falhar
      console.log("Erro durante logout global:", error);
    }

    try {
      console.log("Tentando login com email e senha...");
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("Erro de autenticação:", error.message);
        logSecurityEvent('failed_login', { email, error: error.message });
        
        // Incrementar tentativas de login para falhas de senha
        const newAttempts = loginAttempts + 1;
        setLoginAttempts(newAttempts);
        
        if (newAttempts >= 5) {
          const lockUntil = new Date(new Date().getTime() + 30 * 60 * 1000); // 30 minutos
          setTemporaryLockUntil(lockUntil);
          throw new Error("Múltiplas tentativas detectadas. Acesso temporariamente bloqueado.");
        }
        
        throw error;
      }
      
      // Redefinir tentativas de login em caso de sucesso
      setLoginAttempts(0);
      
      // Verificar se o email foi confirmado
      if (data.user && !data.user.email_confirmed_at) {
        throw new Error("Email não confirmado. Por favor, verifique sua caixa de entrada.");
      }
      
      if (data.user) {
        console.log("Login bem-sucedido, redirecionando...");
        toast.success("Login realizado com sucesso!");
        
        // Usar setTimeout para evitar problemas de atualização de estado
        setTimeout(() => {
          if (navigate) {
            navigate("/");
          } else {
            // Fallback if navigate is not available
            window.location.href = "/";
          }
        }, 100);
        
        return data;
      }
    } catch (error: any) {
      console.error("Erro de login detalhado:", error);
      
      if (error.message.includes("Invalid login credentials")) {
        throw new Error("Email ou senha inválidos");
      } else if (error.message.includes("Email not confirmed")) {
        throw new Error("Email não confirmado. Por favor, verifique sua caixa de entrada.");
      } else {
        throw error;
      }
    }
  };

  return { signIn };
};
