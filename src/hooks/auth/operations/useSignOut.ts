
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { cleanupAuthState } from "@/utils/authUtils";

export const useSignOut = ({ navigate }: any) => {
  const signOut = async () => {
    try {
      console.log("Iniciando processo de logout...");
      
      // Primeiro limpar estado local de autenticação
      cleanupAuthState();
      
      // Tentar logout no Supabase com escopo global
      try {
        console.log("Enviando solicitação de logout ao Supabase...");
        await supabase.auth.signOut({ scope: 'global' });
        console.log("Logout no Supabase realizado com sucesso");
      } catch (err) {
        // Ignorar erros no logout do Supabase
        console.log("Erro no signOut do Supabase (ignorado):", err);
      }
      
      console.log("Redirecionando para página de autenticação...");
      
      // Garantir que todas as notificações sejam exibidas antes do redirecionamento
      toast.success("Logout realizado com sucesso!");
      
      // Pequeno delay para garantir que o toast seja exibido
      setTimeout(() => {
        // Usar window.location para garantir um recarregamento completo
        window.location.href = "/auth";
      }, 200);
    } catch (error: any) {
      console.error("Erro no logout:", error);
      toast.error("Erro ao fazer logout");
      
      // Mesmo com erro, redirecionar para página de autenticação
      setTimeout(() => {
        window.location.href = "/auth";
      }, 500);
    }
  };

  return { signOut };
};
