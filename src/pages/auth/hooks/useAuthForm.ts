
import { useState, FormEvent, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { cleanupAuthState } from "@/utils/authUtils";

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
    console.log("Cleaning old authentication tokens...");
    cleanupAuthState();
  }, []);

  // Handle login submission
  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    console.log(`Trying to login with email: ${email}`);
    
    try {
      // Clear any existing tokens first
      cleanupAuthState();
      
      await signIn(email, password);
      // Note: No need to set success message as user will be redirected
    } catch (error: any) {
      console.error("Error handling login:", error);
      setError(error.message || "Error logging in");
      
      // Check if the error is related to email verification
      if (error.message.includes("Email not confirmed")) {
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
      cleanupAuthState();
      
      await signUp(email, password);
      setSuccess("Registration successful! Please check your email to confirm your account.");
      setVerificationEmailSent(true);
      setLastEmailUsed(email);
    } catch (error: any) {
      console.error("Error handling registration:", error);
      setError(error.message || "Error registering");
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle resend verification email
  const handleResendVerification = async () => {
    setIsLoading(true);
    
    try {
      await resendVerificationEmail(lastEmailUsed || email);
      toast.success("Verification email resent successfully!");
    } catch (error: any) {
      console.error("Error resending verification:", error);
      toast.error(error.message || "Error resending verification email");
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
