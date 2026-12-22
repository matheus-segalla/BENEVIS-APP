
// This is a simplified connection manager for handling online/offline states
// It can be extended with more sophisticated connection checking logic

type ConnectionStatus = 'online' | 'offline' | 'reconnecting' | 'checking';

class ConnectionManager {
  private status: ConnectionStatus = 'online';
  private listeners: ((status: ConnectionStatus) => void)[] = [];

  constructor() {
    // Set up initial listeners for online/offline events
    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.handleOnline);
      window.addEventListener('offline', this.handleOffline);
    }
  }

  private handleOnline = () => {
    this.updateStatus('online');
  };

  private handleOffline = () => {
    this.updateStatus('offline');
  };

  private updateStatus(newStatus: ConnectionStatus) {
    if (this.status !== newStatus) {
      this.status = newStatus;
      this.notifyListeners();
    }
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.status));
  }

  public getStatus(): ConnectionStatus {
    return this.status;
  }

  public addStatusListener(
    callback: (status: ConnectionStatus) => void
  ): () => void {
    this.listeners.push(callback);
    
    // Return a function to remove this listener
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  public forceCheck = async (_showToast: boolean = true): Promise<boolean> => {
    // Don't check if we're already in the checking state
    if (this.status === 'checking') return false;

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.updateStatus('offline');
      return false;
    }

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey =
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

    // Sem endpoint configurado, confia em navigator.onLine
    if (!supabaseUrl) {
      this.updateStatus('online');
      return true;
    }

    this.updateStatus('checking');

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${supabaseUrl}/rest/v1/`, {
        method: 'HEAD',
        headers: supabaseKey ? { apikey: supabaseKey } : undefined,
        signal: controller.signal,
        cache: 'no-store'
      });

      clearTimeout(timeoutId);

      // Qualquer resposta HTTP do servidor Supabase confirma conectividade de rede
      if (response.status < 500) {
        this.updateStatus('online');
        return true;
      }

      this.updateStatus('offline');
      return false;
    } catch {
      this.updateStatus('offline');
      return false;
    }
  };
}

// Export a singleton instance
export const connectionManager = new ConnectionManager();

// Export the type for use in other files
export type { ConnectionStatus };
