
import { useState, FormEvent, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export const useAuthForm = () => {
  const { signIn, signUp, resendVerificationEmail } = useAuth();
  const [searchParams] = useSearchParams();
  
  const [email, setEmail] = useState("benevisloja@gmail.com");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("login");
  const [verificationEmailSent, setVerificationEmailSent] = useState(false);
  const [lastEmailUsed, setLastEmailUsed] = useState("");

  // Check for auth params in URL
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

  // Clear local storage auth tokens to prevent issues
  useEffect(() => {
    // Clear existing auth tokens on mount to prevent stale token issues
    const clearExistingTokens = () => {
      console.log("Limpando tokens de autenticação antigos...");
      try {
        Object.keys(localStorage).forEach((key) => {
          if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
            localStorage.removeItem(key);
            console.log(`Removido: ${key}`);
          }
        });
      } catch (err) {
        console.error("Erro ao limpar tokens:", err);
      }
    };
    
    clearExistingTokens();
  }, []);

  // Handle login submission
  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    console.log(`Tentando login com email: ${email}`);
    
    try {
      // Clear any existing tokens first
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
          localStorage.removeItem(key);
        }
      });
      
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
      // Clear any existing tokens first
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
          localStorage.removeItem(key);
        }
      });
      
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

  return {
    email,
    setEmail,
    password,
    setPassword,
    isLoading,
    error,
    success,
    activeTab,
    setActiveTab,
    verificationEmailSent,
    lastEmailUsed,
    handleLoginSubmit,
    handleSignupSubmit,
    handleResendVerification
  };
};
