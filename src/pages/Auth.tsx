import { useState, FormEvent, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import AuthTabs from "@/components/auth/AuthTabs";
import { useIsMobile } from "@/hooks/use-mobile";
import { getErrorMessage } from "@/lib/errors";

const Auth = () => {
  const { user, signIn, signUp, resendVerificationEmail, loginAttempts } = useAuth();
  const isMobile = useIsMobile();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("login");
  const [verificationEmailSent, setVerificationEmailSent] = useState(false);
  const [lastEmailUsed, setLastEmailUsed] = useState("");
  
  // Reset states when switching tabs
  useEffect(() => {
    setError(null);
    setSuccess(null);
  }, [activeTab]);
  
  // If we already have a user, redirect to home
  if (user) {
    return <Navigate to="/" replace />;
  }

  // Handle login submission
  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await signIn(email, password);
      if (result && 'error' in result) {
        setError(result.error);
        if (result.error.includes("Email não confirmado")) {
          setVerificationEmailSent(true);
          setLastEmailUsed(email);
        }
      }
      // Note: No need to set success message as user will be redirected
    } catch (error: unknown) {
      const message = getErrorMessage(error, "Erro ao fazer login");
      setError(message);
      
      // Check if the error is related to email verification
      if (message.includes("Email não confirmado")) {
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
      const result = await signUp(email, password);
      if (result && 'error' in result) {
        setError(result.error);
        return;
      }
      setSuccess("Cadastro realizado com sucesso! Verifique seu email para confirmar sua conta.");
      setVerificationEmailSent(true);
      setLastEmailUsed(email);
    } catch (error: unknown) {
      setError(getErrorMessage(error, "Erro ao cadastrar"));
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle resend verification email
  const handleResendVerification = async () => {
    setIsLoading(true);
    
    try {
      await resendVerificationEmail(lastEmailUsed); // Pass the email directly
      toast.success("Email de verificação reenviado com sucesso!");
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Erro ao reenviar email de verificação"));
    } finally {
      setIsLoading(false);
    }
  };

  // Check if account is temporarily locked
  const isTemporarilyLocked = loginAttempts >= 5;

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
