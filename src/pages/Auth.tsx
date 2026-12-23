import { useState, FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import AuthTabs from "@/components/auth/AuthTabs";
import { useIsMobile } from "@/hooks/use-mobile";
import { getErrorMessage } from "@/lib/errors";

const Auth = () => {
  const { user, signIn, resendVerificationEmail, loginAttempts } = useAuth();
  const isMobile = useIsMobile();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verificationEmailSent, setVerificationEmailSent] = useState(false);
  const [lastEmailUsed, setLastEmailUsed] = useState("");

  // If we already have a user, redirect to home
  if (user) {
    return <Navigate to="/" replace />;
  }

  // Check if account is temporarily locked
  const isTemporarilyLocked = loginAttempts >= 5;

  // Handle login submission
  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isTemporarilyLocked) {
      setError("Muitas tentativas de login. Aguarde antes de tentar novamente.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await signIn(email, password);
      if (result && "error" in result) {
        setError(result.error);
        if (result.error.includes("Email não confirmado")) {
          setVerificationEmailSent(true);
          setLastEmailUsed(email);
        }
      }
    } catch (error: unknown) {
      const message = getErrorMessage(error, "Erro ao fazer login");
      setError(message);

      if (message.includes("Email não confirmado")) {
        setVerificationEmailSent(true);
        setLastEmailUsed(email);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handle resend verification email
  const handleResendVerification = async () => {
    setIsLoading(true);

    try {
      await resendVerificationEmail(lastEmailUsed);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Erro ao reenviar email de verificação"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-gray-50 px-4 py-8 pt-safe pb-safe">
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
            isDisabled={isTemporarilyLocked}
            error={error}
            success={null}
            verificationEmailSent={verificationEmailSent}
            lastEmailUsed={lastEmailUsed}
            handleResendVerification={handleResendVerification}
            showMfaAlert={false}
            onLoginSubmit={handleLoginSubmit}
          />
        </CardContent>
        <CardFooter className="flex justify-center">
          <p className="text-xs text-gray-500 text-center">
            {isTemporarilyLocked
              ? "Acesso temporariamente bloqueado por excesso de tentativas. Recarregue a página ou tente mais tarde."
              : "Acesso restrito a usuários autorizados."}
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Auth;
