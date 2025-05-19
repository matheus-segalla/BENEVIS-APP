
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import AuthTabs from "@/components/auth/AuthTabs";
import { useIsMobile } from "@/hooks/use-mobile";
import AuthLoading from "./components/AuthLoading";
import AuthContainer from "./components/AuthContainer";
import AuthFooter from "./components/AuthFooter";
import { useInitialSessionCheck } from "./hooks/useInitialSessionCheck";
import { useAuthForm } from "./hooks/useAuthForm";

const Auth = () => {
  // Custom hooks
  const { initialSessionCheck, isRedirecting, setIsRedirecting } = useInitialSessionCheck();
  const { user, loading } = useAuth();
  const isMobile = useIsMobile();
  const {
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
  } = useAuthForm();
  
  // If still performing initial check, show loading
  if (initialSessionCheck.loading) {
    return <AuthLoading />;
  }
  
  // If we have a session from initial check, redirect to home
  if (initialSessionCheck.hasSession && !isRedirecting) {
    console.log("Redirecionando para a página inicial após verificação inicial");
    setIsRedirecting(true);
    return <Navigate to="/" replace />;
  }
  
  // If we already have a user and are not loading, redirect to home
  if (user && !loading && !isRedirecting) {
    console.log("Usuário já autenticado, redirecionando para /");
    setIsRedirecting(true);
    return <Navigate to="/" replace />;
  }

  // If we are loading authentication state, show loading
  if (loading) {
    return (
      <AuthContainer>
        <div className="text-center py-6">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p>Verificando autenticação...</p>
        </div>
      </AuthContainer>
    );
  }

  return (
    <AuthContainer footerContent={<AuthFooter />}>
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
    </AuthContainer>
  );
};

export default Auth;
