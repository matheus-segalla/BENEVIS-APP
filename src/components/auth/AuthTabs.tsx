
import { FormEvent } from "react";
import LoginForm from "./LoginForm";
import VerificationEmailAlert from "./VerificationEmailAlert";

type AuthTabsProps = {
  email: string;
  setEmail: (email: string) => void;
  password: string;
  setPassword: (password: string) => void;
  isLoading: boolean;
  isDisabled?: boolean;
  error: string | null;
  success: string | null;
  verificationEmailSent: boolean;
  lastEmailUsed: string;
  handleResendVerification: () => Promise<void>;
  showMfaAlert?: boolean;
  onLoginSubmit?: (e: FormEvent) => void;
};

const AuthTabs = ({
  email,
  setEmail,
  password,
  setPassword,
  isLoading,
  isDisabled = false,
  error,
  success,
  verificationEmailSent,
  handleResendVerification,
  showMfaAlert = false,
  onLoginSubmit,
}: AuthTabsProps) => {
  return (
    <div className="w-full">
      <LoginForm
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        isLoading={isLoading}
        isDisabled={isDisabled}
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
    </div>
  );
};

export default AuthTabs;
