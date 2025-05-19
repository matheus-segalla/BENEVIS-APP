import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { AUTHORIZED_EMAIL, cleanupAuthState, logSecurityEvent } from "@/utils/authUtils";

export const useAuthOperations = ({
  user,
  setLoginAttempts,
  loginAttempts,
  setTemporaryLockUntil,
  temporaryLockUntil,
  isTemporarilyLocked,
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

  const signUp = async (email: string, password: string) => {
    console.log("Tentativa de cadastro:", email);
    
    // Permitir cadastro apenas para email autorizado
    if (email.toLowerCase() !== AUTHORIZED_EMAIL.toLowerCase()) {
      logSecurityEvent('unauthorized_signup_attempt', { email });
      throw new Error("Apenas emails autorizados podem se cadastrar no sistema");
    }
    
    // Extrair nome de usuário do email (parte antes de @)
    const username = email.split('@')[0];
    
    // Limpar estado de autenticação existente antes do cadastro
    cleanupAuthState();
    
    try {
      console.log("Tentando cadastrar usuário...");
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
          data: {
            username: username,
          }
        }
      });

      if (error) {
        console.error("Erro no cadastro:", error.message);
        logSecurityEvent('failed_signup', { email, error: error.message });
        
        if (error.message.includes("User already registered")) {
          throw new Error("Este email já está cadastrado");
        } else {
          throw error;
        }
      }
      
      console.log("Cadastro bem-sucedido!");
      logSecurityEvent('successful_signup', { email });
      return data;
    } catch (error) {
      console.error("Erro detalhado no cadastro:", error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      console.log("Iniciando processo de logout...");
      
      // Limpar estado de autenticação
      cleanupAuthState();
      
      // Tentar logout global
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        // Ignorar erros no logout
        console.log("Erro no signOut (ignorado):", err);
      }
      
      // Limpar estado local
      
      console.log("Redirecionando para página de autenticação...");
      
      // Usar window.location para garantir um recarregamento completo
      window.location.href = "/auth";
      
      toast.success("Logout realizado com sucesso!");
    } catch (error: any) {
      console.error("Erro no logout:", error);
      toast.error("Erro ao fazer logout");
    }
  };

  const resendVerificationEmail = async (email: string) => {
    // Permitir reenvio apenas para email autorizado
    if (email.toLowerCase() !== AUTHORIZED_EMAIL.toLowerCase()) {
      logSecurityEvent('unauthorized_verification_request', { email });
      throw new Error("Este email não está autorizado");
    }
    
    try {
      console.log("Reenviando email de verificação...");
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
        }
      });

      if (error) {
        console.error("Erro ao reenviar verificação:", error);
        logSecurityEvent('failed_verification_resend', { email, error: error.message });
        throw error;
      }

      console.log("Email de verificação reenviado com sucesso!");
      logSecurityEvent('verification_email_resent', { email });
      return true;
    } catch (error) {
      console.error("Erro detalhado ao reenviar verificação:", error);
      throw error;
    }
  };

  // Adicionar um método para habilitar MFA (autenticação multifator)
  const setupMFA = async () => {
    if (!user) throw new Error("Usuário não está autenticado");
    
    logSecurityEvent('mfa_setup_initiated', { userId: user.id });
    
    // Isso normalmente redirecionaria para a página de configuração MFA do Supabase
    if (navigate) {
      navigate('/auth/mfa');
    } else {
      // Fallback if navigate is not available
      window.location.href = "/auth/mfa";
    }
    return true;
  };

  return {
    signIn,
    signUp,
    signOut,
    resendVerificationEmail,
    setupMFA
  };
};
