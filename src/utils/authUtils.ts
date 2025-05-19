
import { toast } from "sonner";

// Email autorizado - apenas este email pode acessar o sistema
export const AUTHORIZED_EMAIL = "benevisloja@gmail.com";

/**
 * Limpa todos os dados de autenticação armazenados no navegador
 * Isso garante que não haja resíduos de sessões antigas causando problemas
 */
export const cleanupAuthState = () => {
  console.log("Limpando estado de autenticação...");
  
  try {
    // Remover tokens padrão do Supabase
    localStorage.removeItem('supabase.auth.token');
    localStorage.removeItem('benevis-auth-storage-key');
    
    // Remover todas as chaves relacionadas ao Supabase de localStorage
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-') || key.includes('auth-storage')) {
        console.log(`Removendo chave: ${key}`);
        localStorage.removeItem(key);
      }
    });
    
    // Remover de sessionStorage se estiver em uso
    if (typeof sessionStorage !== 'undefined') {
      Object.keys(sessionStorage).forEach((key) => {
        if (key.startsWith('supabase.auth.') || key.includes('sb-') || key.includes('auth-storage')) {
          console.log(`Removendo chave de sessão: ${key}`);
          sessionStorage.removeItem(key);
        }
      });
    }
    
    // Remover cookies relacionados à autenticação
    document.cookie.split(';').forEach(function(c) {
      if (c.trim().startsWith('sb-')) {
        document.cookie = c.replace(/^ +/, '').replace(/=.*/, '=;expires=' + new Date().toUTCString() + ';path=/');
      }
    });
    
    console.log("Estado de autenticação limpo com sucesso");
  } catch (error) {
    console.error("Erro ao limpar estado de autenticação:", error);
  }
};

// Registrar eventos de segurança no console e potencialmente em um endpoint do servidor
export const logSecurityEvent = (event: string, details: any) => {
  console.log(`EVENTO DE SEGURANÇA: ${event}`, details);
  // No futuro, isso poderia enviar logs para um endpoint do servidor
};

// Check if we're in a Router context
export const isInRouterContext = () => {
  try {
    // This will throw an error if we're not in a Router context
    require('react-router-dom').useLocation();
    return true;
  } catch (e) {
    return false;
  }
};
