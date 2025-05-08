
import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import AuthTabs from "@/components/auth/AuthTabs";
import { useIsMobile } from "@/hooks/use-mobile";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ShieldAlert } from "lucide-react";

const Auth = () => {
  const { 
    user, 
    signIn, 
    signUp, 
    resendVerificationEmail, 
    loading: authLoading, 
    isTemporarilyLocked,
    loginAttempts 
  } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("login");
  const [verificationEmailSent, setVerificationEmailSent] = useState(false);
  const [lastEmailUsed, setLastEmailUsed] = useState("");
  const [showMfaAlert, setShowMfaAlert] = useState(true); // Always show MFA alert
  const isMobile = useIsMobile();

  // Clear error messages after 10 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(null);
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);
    setLastEmailUsed(email);
    
    try {
      await signIn(email, password);
      // If we get here, login was successful
    } catch (error: any) {
      setError(error.message || "Erro ao fazer login");
      
      if (error.message.includes("Email não confirmado")) {
        setVerificationEmailSent(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);
    setLastEmailUsed(email);
    
    // Validate password strength
    if (password.length < 8) {
      setError("A senha deve ter pelo menos 8 caracteres");
      setIsLoading(false);
      return;
    }

    // Check for common security patterns
    if (!/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[a-z]/.test(password)) {
      setError("A senha deve conter letras maiúsculas, minúsculas e números");
      setIsLoading(false);
      return;
    }
    
    try {
      const response = await signUp(email, password);
      
      if (response?.user?.identities?.length === 0) {
        setError("Este email já está cadastrado");
      } else {
        setSuccess("Cadastro iniciado! Verifique seu email para confirmar sua conta.");
        setVerificationEmailSent(true);
      }
    } catch (error: any) {
      console.error("Signup error:", error);
      setError(error.message || "Erro ao criar conta");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setIsLoading(true);
    try {
      await resendVerificationEmail(lastEmailUsed);
      setSuccess("Email de verificação reenviado com sucesso!");
    } catch (error: any) {
      setError("Erro ao reenviar email de verificação: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <Card className={`${isMobile ? 'w-full' : 'w-[400px]'}`}>
        <CardHeader>
          <CardTitle className="text-2xl text-center">BENEVIS</CardTitle>
        </CardHeader>
        <CardContent>
          {isTemporarilyLocked && (
            <Alert className="mb-4 bg-red-50 text-red-700 border-red-200">
              <AlertTitle>Conta temporariamente bloqueada</AlertTitle>
              <AlertDescription>
                Múltiplas tentativas de login detectadas. Tente novamente mais tarde.
              </AlertDescription>
            </Alert>
          )}
          
          {loginAttempts > 0 && !isTemporarilyLocked && (
            <Alert className="mb-4 bg-yellow-50 text-yellow-700 border-yellow-200">
              <AlertDescription>
                Tentativas de login: {loginAttempts}/5
              </AlertDescription>
            </Alert>
          )}
          
          {showMfaAlert && (
            <Alert className="mb-4 bg-blue-50 text-blue-700 border-blue-200">
              <ShieldAlert className="h-4 w-4 mr-2" />
              <AlertDescription>
                Recomendamos ativar a autenticação de dois fatores (2FA) após o login para maior segurança.
              </AlertDescription>
            </Alert>
          )}
          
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
            showMfaAlert={showMfaAlert}
            onLoginSubmit={handleLogin}
            onSignupSubmit={handleSignUp}
          />
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-xs text-gray-500">
            Somente emails autorizados podem acessar o sistema.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Auth;
