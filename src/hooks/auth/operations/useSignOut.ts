
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { cleanupAuthState } from "@/utils/authUtils";

export const useSignOut = ({ navigate }: any) => {
  const signOut = async () => {
    try {
      console.log("Iniciando processo de logout...");
      
      // Limpar estado de autenticação
      cleanupAuthState();
      
      // Tentar logout global
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        // Ignorar erros no logout
        console.log("Erro no signOut (ignorado):", err);
      }
      
      // Limpar estado local
      
      console.log("Redirecionando para página de autenticação...");
      
      // Usar window.location para garantir um recarregamento completo
      window.location.href = "/auth";
      
      toast.success("Logout realizado com sucesso!");
    } catch (error: any) {
      console.error("Erro no logout:", error);
      toast.error("Erro ao fazer logout");
    }
  };

  return { signOut };
};
