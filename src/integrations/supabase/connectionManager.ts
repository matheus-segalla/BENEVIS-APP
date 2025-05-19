
import { supabase } from "./client";
import { toast } from "sonner";
import { localDB } from "@/utils/indexedDB";

// Connection status tracking
let connectionStatus = {
  isConnected: false,
  lastChecked: 0,
  checkInProgress: false,
  retryCount: 0,
  maxRetries: 5
};

/**
 * Tests the Supabase connection with improved error handling
 */
export const testSupabaseConnection = async (forceCheck = false): Promise<boolean> => {
  // Avoid multiple simultaneous checks
  if (connectionStatus.checkInProgress) {
    return connectionStatus.isConnected;
  }
  
  // Don't check too frequently (once every 10 seconds max)
  const now = Date.now();
  if (!forceCheck && now - connectionStatus.lastChecked < 10000 && connectionStatus.lastChecked !== 0) {
    return connectionStatus.isConnected;
  }
  
  connectionStatus.checkInProgress = true;
  connectionStatus.lastChecked = now;
  
  try {
    console.log('Testando conexão com o Supabase...');
    
    // Check authentication first
    const { data: authData } = await supabase.auth.getSession();
    const hasSession = !!authData.session;
    
    // Then verify database access with a lightweight query
    const { data, error } = await supabase
      .from('products')
      .select('count(*)', { count: 'exact', head: true });
      
    if (error) {
      console.error('Erro ao conectar no Supabase:', error);
      
      // Specific error handling based on error codes
      if (error.code === 'PGRST204') {
        toast.error("Erro de conexão: Banco de dados não respondendo");
      } else if (error.code === '42P01') {
        toast.error("Erro de estrutura: Tabela não encontrada");
      } else {
        toast.error(`Erro de conexão com o banco de dados: ${error.message}`);
      }
      
      connectionStatus.isConnected = false;
      connectionStatus.retryCount += 1;
      
      if (connectionStatus.retryCount > connectionStatus.maxRetries) {
        toast.error("Limite de tentativas excedido. Usando dados locais quando possível.");
        await activateOfflineMode();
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
    }
    
    return true;
  } catch (error) {
    console.error('Erro inesperado ao conectar no Supabase:', error);
    toast.error("Erro de conexão inesperado. Verifique sua Internet.");
    
    connectionStatus.isConnected = false;
    connectionStatus.retryCount += 1;
    
    if (connectionStatus.retryCount > connectionStatus.maxRetries) {
      toast.error("Limite de tentativas excedido. Usando dados locais quando possível.");
      await activateOfflineMode();
    }
    
    return false;
  } finally {
    connectionStatus.checkInProgress = false;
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
 * Checks if the app is in offline mode
 */
export const isOfflineMode = (): boolean => {
  return localStorage.getItem('app_offline_mode') === 'true';
};

// Automatically test connection when module loads
testSupabaseConnection();
