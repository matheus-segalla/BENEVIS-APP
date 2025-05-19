
import { useEffect, useState, useCallback } from "react";
import { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useLocation, useNavigate } from "react-router-dom";

// Email autorizado - apenas este email pode acessar o sistema
const AUTHORIZED_EMAIL = "benevisloja@gmail.com";

// Função para limpar todo o estado de autenticação do Supabase
const cleanupAuthState = () => {
  console.log("Limpando estado de autenticação...");
  
  // Remover tokens padrão de autenticação
  localStorage.removeItem('supabase.auth.token');
  
  // Remover todas as chaves de autenticação do Supabase do localStorage
  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
      console.log(`Removendo chave: ${key}`);
      localStorage.removeItem(key);
    }
  });
  
  // Remover do sessionStorage se estiver em uso
  if (typeof sessionStorage !== 'undefined') {
    Object.keys(sessionStorage).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
        console.log(`Removendo chave de sessão: ${key}`);
        sessionStorage.removeItem(key);
      }
    });
  }
};

// Registrar eventos de segurança no console e potencialmente em um endpoint do servidor
const logSecurityEvent = (event: string, details: any) => {
  console.log(`EVENTO DE SEGURANÇA: ${event}`, details);
  // No futuro, isso poderia enviar logs para um endpoint do servidor
};

// Check if we're in a Router context
const isInRouterContext = () => {
  try {
    // This will throw an error if we're not in a Router context
    useLocation();
    return true;
  } catch (e) {
    return false;
  }
};

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [temporaryLockUntil, setTemporaryLockUntil] = useState<Date | null>(null);
  const [isAuthInitialized, setIsAuthInitialized] = useState(false);
  
  // Check if we're in a Router context first
  const inRouterContext = isInRouterContext();
  
  // Use navigate and location only if in Router context
  const navigate = inRouterContext ? useNavigate() : null;
  const location = inRouterContext ? useLocation() : null;

  // Verificar se a conta está temporariamente bloqueada
  const isTemporarilyLocked = useCallback(() => {
    if (!temporaryLockUntil) return false;
    return new Date() < temporaryLockUntil;
  }, [temporaryLockUntil]);

  // Redefinir tentativas de login após 30 minutos
  useEffect(() => {
    const resetAttemptsInterval = setInterval(() => {
      if (loginAttempts > 0) {
        setLoginAttempts(0);
      }
      if (temporaryLockUntil && new Date() > temporaryLockUntil) {
        setTemporaryLockUntil(null);
      }
    }, 30 * 60 * 1000); // 30 minutos
    
    return () => clearInterval(resetAttemptsInterval);
  }, [loginAttempts, temporaryLockUntil]);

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
  }, [user]);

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
  }, []);

  const signIn = async (email: string, password: string) => {
    console.log("Tentativa de login:", email);
    
    // Impedir login se temporariamente bloqueado
    if (isTemporarilyLocked()) {
      const waitMinutes = Math.ceil((temporaryLockUntil!.getTime() - new Date().getTime()) / 60000);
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
      
      // Limpar estado
      setUser(null);
      setSession(null);
      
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
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    resendVerificationEmail,
    setupMFA,
    isTemporarilyLocked: isTemporarilyLocked(),
    loginAttempts
  };
};
