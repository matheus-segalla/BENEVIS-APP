
import { logSecurityEvent } from "@/utils/authUtils";

export const useSetupMFA = ({ user, navigate }: any) => {
  const setupMFA = async () => {
    if (!user) throw new Error("Usuário não está autenticado");
    
    logSecurityEvent('mfa_setup_initiated', { userId: user.id });
    
    // Isso normalmente redirecionaria para a página de configuração MFA do Supabase
    if (navigate) {
      navigate('/auth/mfa');
    } else {
      // Fallback if navigate is not available
      window.location.href = "/auth/mfa";
    }
    return true;
  };

  return { setupMFA };
};
