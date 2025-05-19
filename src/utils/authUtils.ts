
import { toast } from "sonner";

// Email autorizado - apenas este email pode acessar o sistema
export const AUTHORIZED_EMAIL = "benevisloja@gmail.com";

// Função para limpar todo o estado de autenticação do Supabase
export const cleanupAuthState = () => {
  console.log("Limpando estado de autenticação...");
  
  // Remover tokens padrão de autenticação
  localStorage.removeItem('supabase.auth.token');
  
  // Remover todas as chaves de autenticação do Supabase do localStorage
  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
      console.log(`Removendo chave: ${key}`);
      localStorage.removeItem(key);
    }
  });
  
  // Remover do sessionStorage se estiver em uso
  if (typeof sessionStorage !== 'undefined') {
    Object.keys(sessionStorage).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
        console.log(`Removendo chave de sessão: ${key}`);
        sessionStorage.removeItem(key);
      }
    });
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
