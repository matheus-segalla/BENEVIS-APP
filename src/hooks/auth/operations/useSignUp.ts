
import { supabase } from "@/integrations/supabase/client";
import { AUTHORIZED_EMAIL, cleanupAuthState, logSecurityEvent } from "@/utils/authUtils";

export const useSignUp = () => {
  const signUp = async (email: string, password: string) => {
    console.log("Tentativa de cadastro:", email);
    
    // Permitir cadastro apenas para email autorizado
    if (email.toLowerCase() !== AUTHORIZED_EMAIL.toLowerCase()) {
      logSecurityEvent('unauthorized_signup_attempt', { email });
      throw new Error("Apenas emails autorizados podem se cadastrar no sistema");
    }
    
    // Extrair nome de usuário do email (parte antes de @)
    const username = email.split('@')[0];
    
    // Limpar estado de autenticação existente antes do cadastro
    cleanupAuthState();
    
    try {
      console.log("Tentando cadastrar usuário...");
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth`,
          data: {
            username: username,
          }
        }
      });

      if (error) {
        console.error("Erro no cadastro:", error.message);
        logSecurityEvent('failed_signup', { email, error: error.message });
        
        if (error.message.includes("User already registered")) {
          throw new Error("Este email já está cadastrado");
        } else {
          throw error;
        }
      }
      
      console.log("Cadastro bem-sucedido!");
      logSecurityEvent('successful_signup', { email });
      return data;
    } catch (error) {
      console.error("Erro detalhado no cadastro:", error);
      throw error;
    }
  };

  return { signUp };
};
