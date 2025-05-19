
import { useSignIn } from './useSignIn';
import { useSignUp } from './useSignUp';
import { useSignOut } from './useSignOut';
import { useResendVerification } from './useResendVerification';
import { useSetupMFA } from './useSetupMFA';

export const useAuthOperations = ({
  user,
  setLoginAttempts,
  loginAttempts,
  setTemporaryLockUntil,
  temporaryLockUntil,
  isTemporarilyLocked,
  navigate
}: any) => {
  // Get individual operations
  const { signIn } = useSignIn({
    loginAttempts,
    setLoginAttempts,
    temporaryLockUntil,
    isTemporarilyLocked,
    setTemporaryLockUntil,
    navigate
  });
  
  const { signUp } = useSignUp();
  const { signOut } = useSignOut({ navigate });
  const { resendVerificationEmail } = useResendVerification();
  const { setupMFA } = useSetupMFA({ user, navigate });

  return {
    signIn,
    signUp,
    signOut,
    resendVerificationEmail,
    setupMFA
  };
};
