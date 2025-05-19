
import { useState, FormEvent, useEffect } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import AuthTabs from "@/components/auth/AuthTabs";
import { useIsMobile } from "@/hooks/use-mobile";
import { supabase } from "@/integrations/supabase/client";

const Auth = () => {
  // First check if we have a session without using hooks that require Router context
  const [initialSessionCheck, setInitialSessionCheck] = useState<{loading: boolean, hasSession: boolean}>({
    loading: true,
    hasSession: false
  });
  
  // Prevent multiple redirects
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
  
  // If still performing initial check, show loading
  if (initialSessionCheck.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
        <Card className="w-[400px]">
          <CardHeader>
            <CardTitle className="text-2xl text-center">BENEVIS</CardTitle>
          </CardHeader>
          <CardContent className="text-center py-6">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p>Verificando autenticação...</p>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  // If we have a session from initial check, redirect to home
  if (initialSessionCheck.hasSession && !isRedirecting) {
    console.log("Redirecionando para a página inicial após verificação inicial");
    setIsRedirecting(true);
    return <Navigate to="/" replace />;
  }
  
  // Now we can safely use the useAuth hook because we know we don't have a session
  // and we are inside the Router context
  const { user, signIn, signUp, resendVerificationEmail, isTemporarilyLocked, loginAttempts, loading } = useAuth();
  const isMobile = useIsMobile();
  const [searchParams] = useSearchParams();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("login");
  const [verificationEmailSent, setVerificationEmailSent] = useState(false);
  const [lastEmailUsed, setLastEmailUsed] = useState("");
  
  // Verificar se há um token de sessão ou outros parâmetros de autenticação
  useEffect(() => {
    const authError = searchParams.get('error');
    if (authError) {
      setError(`Erro de autenticação: ${authError}`);
    }
    
    const authSuccess = searchParams.get('success');
    if (authSuccess) {
      setSuccess("Autenticação confirmada com sucesso!");
    }
  }, [searchParams]);
  
  // Reset states when switching tabs
  useEffect(() => {
    setError(null);
    setSuccess(null);
  }, [activeTab]);
  
  // Se já temos um usuário e não estamos aguardando carregamento, redirecionar para home
  if (user && !loading && !isRedirecting) {
    console.log("Usuário já autenticado, redirecionando para /");
    setIsRedirecting(true);
    return <Navigate to="/" replace />;
  }

  // Handle login submission
  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      await signIn(email, password);
      // Note: No need to set success message as user will be redirected
    } catch (error: any) {
      console.error("Erro no tratamento de login:", error);
      setError(error.message || "Erro ao fazer login");
      
      // Check if the error is related to email verification
      if (error.message.includes("Email não confirmado")) {
        setVerificationEmailSent(true);
        setLastEmailUsed(email);
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle signup submission
  const handleSignupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      await signUp(email, password);
      setSuccess("Cadastro realizado com sucesso! Verifique seu email para confirmar sua conta.");
      setVerificationEmailSent(true);
      setLastEmailUsed(email);
    } catch (error: any) {
      console.error("Erro no tratamento de cadastro:", error);
      setError(error.message || "Erro ao cadastrar");
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle resend verification email
  const handleResendVerification = async () => {
    setIsLoading(true);
    
    try {
      await resendVerificationEmail(lastEmailUsed || email);
      toast.success("Email de verificação reenviado com sucesso!");
    } catch (error: any) {
      console.error("Erro ao reenviar verificação:", error);
      toast.error(error.message || "Erro ao reenviar email de verificação");
    } finally {
      setIsLoading(false);
    }
  };

  // Se estamos carregando o estado de autenticação, mostrar tela de carregamento
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
        <Card className={isMobile ? "w-[95%] max-w-md" : "w-[400px]"}>
          <CardHeader>
            <CardTitle className="text-2xl text-center">BENEVIS</CardTitle>
          </CardHeader>
          <CardContent className="text-center py-6">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            <p>Verificando autenticação...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <Card className={isMobile ? "w-[95%] max-w-md" : "w-[400px]"}>
        <CardHeader>
          <CardTitle className="text-2xl text-center">BENEVIS</CardTitle>
        </CardHeader>
        <CardContent>
          <AuthTabs
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            isLoading={isLoading}
            error={error}
            success={success}
            verificationEmailSent={verificationEmailSent}
            lastEmailUsed={lastEmailUsed}
            handleResendVerification={handleResendVerification}
            setActiveTab={setActiveTab}
            showMfaAlert={false}
            onLoginSubmit={handleLoginSubmit}
            onSignupSubmit={handleSignupSubmit}
          />
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-xs text-gray-500">
            {isTemporarilyLocked ? (
              "Conta temporariamente bloqueada por excesso de tentativas. Tente novamente mais tarde."
            ) : (
              "Sistema de autenticação protegido. Use o email autorizado."
            )}
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Auth;
