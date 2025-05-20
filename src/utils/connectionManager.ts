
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

  public forceCheck = async (showToast: boolean = true): Promise<boolean> => {
    // Don't check if we're already in the checking state
    if (this.status === 'checking') return false;

    this.updateStatus('checking');

    try {
      // Add a small random delay to prevent all clients checking at once
      const randomDelay = Math.floor(Math.random() * 500) + 100;
      await new Promise(resolve => setTimeout(resolve, randomDelay));

      // Simple ping to check connectivity - can be replaced with your API endpoint
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch('/api/ping', { 
        method: 'HEAD',
        signal: controller.signal,
        cache: 'no-store'
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        this.updateStatus('online');
        return true;
      } else {
        this.updateStatus('offline');
        return false;
      }
    } catch (error) {
      this.updateStatus('offline');
      return false;
    }
  };
}

// Export a singleton instance
export const connectionManager = new ConnectionManager();

// Export the type for use in other files
export type { ConnectionStatus };
