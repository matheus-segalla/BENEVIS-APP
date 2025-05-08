
import { localDB } from './indexedDB';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { toast } from 'sonner';

// Definindo tipos para a fila de sincronização
export type SyncOperation = {
  id: string;
  type: 'create' | 'update' | 'delete';
  entity: 'order' | 'customer' | 'product' | 'account';
  data: any;
  timestamp: number;
  status: 'pending' | 'processing' | 'failed';
  retries: number;
};

// Status object to track operations
export type SyncQueueStatus = {
  pending: number;
  failed: number;
  total: number;
  lastSync: string | null;
  processing: boolean;
};

// Classe para gerenciar a fila de sincronização
export class SyncQueueManager {
  private static STORE_NAME = 'syncQueue';
  private isProcessing = false;
  private syncStatus: SyncQueueStatus = {
    pending: 0,
    failed: 0,
    total: 0,
    lastSync: null,
    processing: false
  };
  private syncListeners: Array<(status: SyncQueueStatus) => void> = [];

  constructor() {
    // Inicializa o IndexedDB com a store para fila de sincronização
    localDB.init([
      { name: SyncQueueManager.STORE_NAME, keyPath: 'id' },
      { name: 'orders', keyPath: 'id' },
      { name: 'customers', keyPath: 'id' },
      { name: 'products', keyPath: 'id' },
      { name: 'accounts', keyPath: 'id' },
    ]).catch(console.error);

    // Adiciona listener para quando a conexão for restaurada
    window.addEventListener('online', () => {
      toast.info("Conexão restaurada. Sincronizando dados...");
      this.processSyncQueue();
    });
    
    // Update status on init
    this.updateStatus();
  }

  // Subscribe to sync status updates
  public subscribeToStatus(callback: (status: SyncQueueStatus) => void): () => void {
    this.syncListeners.push(callback);
    
    // Immediately send current status
    callback({...this.syncStatus});
    
    // Return unsubscribe function
    return () => {
      this.syncListeners = this.syncListeners.filter(cb => cb !== callback);
    };
  }
  
  // Update sync status and notify listeners
  private async updateStatus(): Promise<void> {
    const queueStatus = await this.getQueueStatus();
    
    this.syncStatus = {
      ...queueStatus,
      processing: this.isProcessing,
      lastSync: this.syncStatus.lastSync
    };
    
    // Notify all listeners
    this.syncListeners.forEach(listener => {
      listener({...this.syncStatus});
    });
  }

  // Adiciona uma operação à fila de sincronização
  async addToQueue(operation: Omit<SyncOperation, 'id' | 'timestamp' | 'status' | 'retries'>): Promise<void> {
    const syncOp: SyncOperation = {
      ...operation,
      id: `${operation.entity}_${operation.type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      status: 'pending',
      retries: 0
    };

    await localDB.put<SyncOperation>(SyncQueueManager.STORE_NAME, syncOp);
    
    // Update status after adding to queue
    await this.updateStatus();
    
    // If we're online, process the queue immediately
    if (navigator.onLine) {
      this.processSyncQueue();
    }
  }

  // Processa a fila de sincronização quando a conexão estiver disponível
  async processSyncQueue(): Promise<void> {
    if (this.isProcessing || !navigator.onLine) return;

    this.isProcessing = true;
    this.syncStatus.processing = true;
    this.notifyListeners();

    try {
      const operations = await localDB.getAll<SyncOperation>(SyncQueueManager.STORE_NAME);
      const pendingOps = operations.filter(op => op.status === 'pending');

      if (pendingOps.length === 0) {
        console.log("No pending operations in sync queue.");
        return;
      }
      
      console.log(`Processing ${pendingOps.length} operations in sync queue`);
      
      let successCount = 0;
      let failCount = 0;
      
      for (const op of pendingOps) {
        try {
          // Marcar como processando
          await localDB.put(SyncQueueManager.STORE_NAME, { ...op, status: 'processing' });
          
          // Log the operation
          console.log(`Synchronizing operation: ${op.type} ${op.entity} ${op.id}`);
          
          // TODO: Implementation will be different for each entity type
          // For now, just simulate success
          const success = Math.random() > 0.1; // 10% chance of failure for testing
          
          if (success) {
            // Após sincronização bem-sucedida, remover da fila
            await localDB.delete(SyncQueueManager.STORE_NAME, op.id);
            successCount++;
          } else {
            // Em caso de erro, incrementar tentativas
            await localDB.put(SyncQueueManager.STORE_NAME, {
              ...op,
              status: 'failed',
              retries: op.retries + 1
            });
            failCount++;
          }
          
          // Update status after each operation
          await this.updateStatus();
          
        } catch (error) {
          console.error(`Error syncing operation ${op.id}:`, error);
          
          // Incrementar contagem de tentativas e voltar para pendente
          await localDB.put(SyncQueueManager.STORE_NAME, {
            ...op,
            status: 'failed',
            retries: op.retries + 1
          });
          failCount++;
          
          // Update status after error
          await this.updateStatus();
        }
      }
      
      // Update last sync time
      this.syncStatus.lastSync = new Date().toISOString();
      
      // Show toast with results
      if (successCount > 0) {
        toast.success(`${successCount} item(s) sincronizado(s) com sucesso${failCount > 0 ? `, ${failCount} falhou` : ''}`);
      } else if (failCount > 0) {
        toast.error(`Falha ao sincronizar ${failCount} item(s)`);
      }
      
    } catch (error) {
      console.error("Error processing sync queue:", error);
      toast.error("Erro ao processar fila de sincronização");
    } finally {
      this.isProcessing = false;
      this.syncStatus.processing = false;
      this.notifyListeners();
    }
  }
  
  private notifyListeners() {
    this.syncListeners.forEach(listener => {
      listener({...this.syncStatus});
    });
  }

  // Retorna o status atual da fila
  async getQueueStatus(): Promise<{ pending: number, failed: number, total: number }> {
    const operations = await localDB.getAll<SyncOperation>(SyncQueueManager.STORE_NAME);
    return {
      pending: operations.filter(op => op.status === 'pending').length,
      failed: operations.filter(op => op.status === 'failed').length,
      total: operations.length
    };
  }
  
  // Retry failed operations
  async retryFailedOperations(): Promise<void> {
    const operations = await localDB.getAll<SyncOperation>(SyncQueueManager.STORE_NAME);
    const failedOps = operations.filter(op => op.status === 'failed');
    
    if (failedOps.length === 0) {
      toast.info("Não há operações com falha para tentar novamente");
      return;
    }
    
    // Mark all as pending again
    for (const op of failedOps) {
      await localDB.put(SyncQueueManager.STORE_NAME, {
        ...op,
        status: 'pending'
      });
    }
    
    toast.info(`Tentando novamente ${failedOps.length} operação(ões)`);
    
    // Update status and process
    await this.updateStatus();
    this.processSyncQueue();
  }
  
  // Create hook for using sync status
  public useStatus() {
    return {
      status: this.syncStatus,
      subscribe: this.subscribeToStatus.bind(this),
      retry: this.retryFailedOperations.bind(this),
      process: this.processSyncQueue.bind(this)
    };
  }
}

// Exporta uma instância singleton para uso em toda a aplicação
export const syncQueue = new SyncQueueManager();

// Hook to use sync queue status
export const useSyncQueueStatus = () => {
  const [status, setStatus] = React.useState<SyncQueueStatus>({
    pending: 0,
    failed: 0,
    total: 0,
    lastSync: null,
    processing: false
  });
  
  React.useEffect(() => {
    const unsubscribe = syncQueue.subscribeToStatus(setStatus);
    return unsubscribe;
  }, []);
  
  return {
    ...status,
    retry: () => syncQueue.retryFailedOperations(),
    process: () => syncQueue.processSyncQueue()
  };
};
