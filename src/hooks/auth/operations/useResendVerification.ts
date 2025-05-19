
import { supabase } from "@/integrations/supabase/client";
import { AUTHORIZED_EMAIL, logSecurityEvent } from "@/utils/authUtils";

export const useResendVerification = () => {
  const resendVerificationEmail = async (email: string) => {
    // Permitir reenvio apenas para email autorizado
    if (email.toLowerCase() !== AUTHORIZED_EMAIL.toLowerCase()) {
      logSecurityEvent('unauthorized_verification_request', { email });
      throw new Error("Este email não está autorizado");
    }
    
    try {
      console.log("Reenviando email de verificação...");
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
        }
      });

      if (error) {
        console.error("Erro ao reenviar verificação:", error);
        logSecurityEvent('failed_verification_resend', { email, error: error.message });
        throw error;
      }

      console.log("Email de verificação reenviado com sucesso!");
      logSecurityEvent('verification_email_resent', { email });
      return true;
    } catch (error) {
      console.error("Erro detalhado ao reenviar verificação:", error);
      throw error;
    }
  };

  return { resendVerificationEmail };
};
