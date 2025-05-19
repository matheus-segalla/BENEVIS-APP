
import { supabase } from "./client";
import { toast } from "sonner";
import { localDB } from "@/utils/indexedDB";

// Connection status tracking
let connectionStatus = {
  isConnected: false,
  lastChecked: 0,
  checkInProgress: false,
  retryCount: 0,
  maxRetries: 5,
  forceNextCheck: false,
  timeoutId: null as null | number,
  reconnectTimer: null as null | number
};

/**
 * Tests the Supabase connection with improved error handling and timeout
 */
export const testSupabaseConnection = async (forceCheck = false): Promise<boolean> => {
  // Force check flag overrides the timing check
  connectionStatus.forceNextCheck = connectionStatus.forceNextCheck || forceCheck;
  
  // Avoid multiple simultaneous checks
  if (connectionStatus.checkInProgress) {
    return connectionStatus.isConnected;
  }
  
  // Don't check too frequently (once every 5 seconds max) unless forced
  const now = Date.now();
  if (!connectionStatus.forceNextCheck && 
      now - connectionStatus.lastChecked < 5000 && 
      connectionStatus.lastChecked !== 0) {
    return connectionStatus.isConnected;
  }
  
  connectionStatus.checkInProgress = true;
  connectionStatus.lastChecked = now;
  connectionStatus.forceNextCheck = false;
  
  // Clear any existing reconnect timer
  if (connectionStatus.reconnectTimer) {
    clearTimeout(connectionStatus.reconnectTimer);
    connectionStatus.reconnectTimer = null;
  }
  
  try {
    console.log('Testando conexão com o Supabase...');
    
    // Set up a timeout for the connection check
    const timeoutPromise = new Promise<{data: null, error: Error}>((_, reject) => {
      connectionStatus.timeoutId = setTimeout(() => {
        reject({ 
          data: null, 
          error: new Error("Timeout checking Supabase connection") 
        });
      }, 8000) as unknown as number;
    });
    
    // Check authentication first
    const authCheckPromise = supabase.auth.getSession();
    
    // Race between the auth check and timeout
    const { data: authData } = await Promise.race([
      authCheckPromise,
      timeoutPromise
    ]);
    
    // Clear timeout if auth check completes
    if (connectionStatus.timeoutId) {
      clearTimeout(connectionStatus.timeoutId);
      connectionStatus.timeoutId = null;
    }
    
    const hasSession = !!authData?.session;
    
    if (!hasSession) {
      console.log('Nenhuma sessão de autenticação encontrada');
      // If we're checking auth specifically and there's no session, return false
      // but don't activate offline mode, as this could be a normal state
      connectionStatus.isConnected = false;
      return false;
    }
    
    // Then verify database access with a lightweight query
    // Set up a new timeout for the DB query
    const dbTimeoutPromise = new Promise<{data: null, error: Error}>((_, reject) => {
      connectionStatus.timeoutId = setTimeout(() => {
        reject({ 
          data: null, 
          error: new Error("Timeout checking database connection") 
        });
      }, 8000) as unknown as number;
    });
    
    const dbQueryPromise = supabase
      .from('products')
      .select('count(*)', { count: 'exact', head: true });
    
    // Race between the DB query and timeout
    const { error } = await Promise.race([
      dbQueryPromise,
      dbTimeoutPromise
    ]);
      
    // Clear timeout if DB query completes
    if (connectionStatus.timeoutId) {
      clearTimeout(connectionStatus.timeoutId);
      connectionStatus.timeoutId = null;
    }
    
    if (error) {
      console.error('Erro ao conectar no Supabase:', error);
      
      // Specific error handling based on error codes
      if (error.code === 'PGRST204') {
        toast.error("Erro de conexão: Banco de dados não respondendo");
      } else if (error.code === '42P01') {
        toast.error("Erro de estrutura: Tabela não encontrada");
      } else if (error.message && error.message.includes('JWT')) {
        toast.error("Erro de autenticação: Token inválido");
        // Clear auth state as the token might be invalid
        clearAuthState();
      } else {
        toast.error(`Erro de conexão com o banco de dados: ${error.message}`);
      }
      
      connectionStatus.isConnected = false;
      connectionStatus.retryCount += 1;
      
      if (connectionStatus.retryCount > connectionStatus.maxRetries) {
        toast.error("Limite de tentativas excedido. Usando dados locais quando possível.");
        await activateOfflineMode();
      } else {
        // Schedule a retry with exponential backoff
        const delay = Math.min(1000 * Math.pow(2, connectionStatus.retryCount), 30000);
        connectionStatus.reconnectTimer = setTimeout(() => {
          testSupabaseConnection(true);
        }, delay) as unknown as number;
      }
      
      return false;
    }
    
    // Connection successful - reset retry counter
    console.log('Conexão com o Supabase estabelecida com sucesso!');
    connectionStatus.isConnected = true;
    connectionStatus.retryCount = 0;
    
    // If we were offline and now we're back online
    const wasOffline = localStorage.getItem('app_offline_mode') === 'true';
    if (wasOffline) {
      localStorage.removeItem('app_offline_mode');
      toast.success("Conexão com o banco restabelecida!");
      
      // TODO: Sync any offline changes when back online
    }
    
    return true;
  } catch (error) {
    // Clear any pending timeout
    if (connectionStatus.timeoutId) {
      clearTimeout(connectionStatus.timeoutId);
      connectionStatus.timeoutId = null;
    }
    
    console.error('Erro inesperado ao conectar no Supabase:', error);
    
    // Check if it's an auth error
    const errorMessage = error instanceof Error ? error.message : String(error);
    if (errorMessage.includes('JWT') || errorMessage.includes('token') || errorMessage.includes('auth')) {
      toast.error("Problema de autenticação detectado. Por favor, faça login novamente.");
      clearAuthState();
      // Redirect to auth page automatically
      window.location.href = '/auth';
      return false;
    }
    
    toast.error("Erro de conexão inesperado. Verifique sua Internet.");
    
    connectionStatus.isConnected = false;
    connectionStatus.retryCount += 1;
    
    if (connectionStatus.retryCount > connectionStatus.maxRetries) {
      toast.error("Limite de tentativas excedido. Usando dados locais quando possível.");
      await activateOfflineMode();
    } else {
      // Schedule a retry with exponential backoff
      const delay = Math.min(1000 * Math.pow(2, connectionStatus.retryCount), 30000);
      connectionStatus.reconnectTimer = setTimeout(() => {
        testSupabaseConnection(true);
      }, delay) as unknown as number;
    }
    
    return false;
  } finally {
    connectionStatus.checkInProgress = false;
  }
};

// Helper function to clear auth state
const clearAuthState = () => {
  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
      localStorage.removeItem(key);
    }
  });
  
  // Also clear from sessionStorage if being used
  if (typeof window !== 'undefined' && window.sessionStorage) {
    Object.keys(sessionStorage).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
        sessionStorage.removeItem(key);
      }
    });
  }
};

/**
 * Activates offline mode when connection fails repeatedly
 */
export const activateOfflineMode = async (): Promise<void> => {
  localStorage.setItem('app_offline_mode', 'true');
  
  // Initialize IndexedDB to store offline data
  try {
    // Define essential tables for offline use
    const offlineTables = [
      { name: 'products', keyPath: 'id' },
      { name: 'customers', keyPath: 'id' },
      { name: 'orders', keyPath: 'id' },
      { name: 'sync_queue', keyPath: 'id' }
    ];
    
    await localDB.init(offlineTables);
    console.log("Modo offline ativado com sucesso");
  } catch (error) {
    console.error("Erro ao inicializar modo offline:", error);
  }
};

/**
 * Forces a connection check on next call to testSupabaseConnection
 */
export const forceConnectionCheck = (): void => {
  connectionStatus.forceNextCheck = true;
};

/**
 * Checks if the app is in offline mode
 */
export const isOfflineMode = (): boolean => {
  return localStorage.getItem('app_offline_mode') === 'true';
};

/**
 * Setup periodic connection checks
 * Checks every 30 seconds if we're in offline mode, otherwise every 5 minutes
 */
const setupConnectionChecks = () => {
  const checkInterval = () => {
    const interval = isOfflineMode() ? 30000 : 300000; // 30s if offline, 5min if online
    setTimeout(() => {
      testSupabaseConnection();
      checkInterval(); // Schedule the next check
    }, interval);
  };
  
  // Start checking
  checkInterval();
};

// Setup periodic connection checks
setupConnectionChecks();

// Automatically test connection when module loads
testSupabaseConnection();
