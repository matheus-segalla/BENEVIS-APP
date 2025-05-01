
import { localDB } from './indexedDB';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';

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

// Classe para gerenciar a fila de sincronização
export class SyncQueueManager {
  private static STORE_NAME = 'syncQueue';
  private isProcessing = false;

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
      this.processSyncQueue();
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
  }

  // Processa a fila de sincronização quando a conexão estiver disponível
  async processSyncQueue(): Promise<void> {
    if (this.isProcessing || !navigator.onLine) return;

    this.isProcessing = true;

    try {
      const operations = await localDB.getAll<SyncOperation>(SyncQueueManager.STORE_NAME);
      const pendingOps = operations.filter(op => op.status === 'pending');

      for (const op of pendingOps) {
        try {
          // Marcar como processando
          await localDB.put(SyncQueueManager.STORE_NAME, { ...op, status: 'processing' });
          
          // Lógica para sincronizar com o servidor seria implementada aqui
          console.log(`Synchronizing operation: ${op.type} ${op.entity} ${op.id}`);
          
          // Após sincronização bem-sucedida, remover da fila
          await localDB.delete(SyncQueueManager.STORE_NAME, op.id);
        } catch (error) {
          console.error(`Error syncing operation ${op.id}:`, error);
          
          // Incrementar contagem de tentativas e voltar para pendente
          await localDB.put(SyncQueueManager.STORE_NAME, {
            ...op,
            status: 'failed',
            retries: op.retries + 1
          });
        }
      }
    } catch (error) {
      console.error("Error processing sync queue:", error);
    } finally {
      this.isProcessing = false;
    }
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
}

// Exporta uma instância singleton para uso em toda a aplicação
export const syncQueue = new SyncQueueManager();
