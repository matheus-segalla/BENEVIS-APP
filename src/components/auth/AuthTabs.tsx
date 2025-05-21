
import { FormEvent, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";
import VerificationEmailAlert from "./VerificationEmailAlert";
import { useIsMobile } from "@/hooks/use-mobile";

type AuthTabsProps = {
  email: string;
  setEmail: (email: string) => void;
  password: string;
  setPassword: (password: string) => void;
  isLoading: boolean;
  error: string | null;
  success: string | null;
  verificationEmailSent: boolean;
  lastEmailUsed: string;
  handleResendVerification: () => Promise<void>;
  setActiveTab: (tab: string) => void;
  showMfaAlert?: boolean;
  onLoginSubmit?: (e: FormEvent) => void;
  onSignupSubmit?: (e: FormEvent) => void;
};

const AuthTabs = ({
  email,
  setEmail,
  password,
  setPassword,
  isLoading,
  error,
  success,
  verificationEmailSent,
  lastEmailUsed,
  handleResendVerification,
  setActiveTab,
  showMfaAlert = false,
  onLoginSubmit,
  onSignupSubmit,
}: AuthTabsProps) => {
  const [activeTabState, setActiveTabState] = useState("login");
  const isMobile = useIsMobile();

  const handleTabChange = (value: string) => {
    setActiveTabState(value);
    setActiveTab(value);
  };

  return (
    <Tabs value={activeTabState} onValueChange={handleTabChange} className="w-full">
      <TabsList className={`grid grid-cols-2 w-full mb-6 border-2 border-border ${isMobile ? 'mb-4' : ''}`}>
        <TabsTrigger value="login" className="text-base py-0.5 px-2 w-full">Login</TabsTrigger>
        <TabsTrigger value="signup" className="text-base py-0.5 px-2 w-full">Cadastro</TabsTrigger>
      </TabsList>

      <TabsContent value="login">
        <LoginForm
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          isLoading={isLoading}
          error={error}
          success={success}
          showMfaAlert={showMfaAlert}
          onSubmit={onLoginSubmit}
        />
        
        {verificationEmailSent && (
          <VerificationEmailAlert
            isLoading={isLoading}
            handleResendVerification={handleResendVerification}
          />
        )}
      </TabsContent>
      
      <TabsContent value="signup">
        <SignupForm
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          isLoading={isLoading}
          error={error}
          success={success}
          setActiveTab={setActiveTab}
          onSubmit={onSignupSubmit}
        />
      </TabsContent>
    </Tabs>
  );
};

export default AuthTabs;
