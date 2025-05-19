
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

// Connection status types
export type ConnectionStatus = 'online' | 'offline' | 'reconnecting';

// Connection manager class
class ConnectionManager {
  private status: ConnectionStatus = 'online';
  private retryCount: number = 0;
  private maxRetries: number = 5;
  private listeners: ((status: ConnectionStatus) => void)[] = [];
  private retryTimeout: number | null = null;
  private lastPingTime: number = 0;

  constructor() {
    this.setupEventListeners();
    this.checkConnection();
  }

  private setupEventListeners() {
    // Listen for online/offline browser events
    window.addEventListener('online', () => this.handleOnline());
    window.addEventListener('offline', () => this.handleOffline());
    
    // Check connection status periodically
    setInterval(() => this.checkConnection(), 30000); // Every 30 seconds
  }

  private handleOnline() {
    console.log('Browser reports online status');
    this.checkConnection();
  }

  private handleOffline() {
    console.log('Browser reports offline status');
    this.updateStatus('offline');
  }

  private async checkConnection() {
    try {
      // Prevent too frequent checks
      const now = Date.now();
      if (now - this.lastPingTime < 5000) { // No more than once every 5 seconds
        return;
      }
      this.lastPingTime = now;

      // Send a lightweight request to Supabase to check connection
      const { error } = await supabase.from('products').select('count', { count: 'exact', head: true });
      
      if (error) {
        console.warn('Connection check failed:', error);
        
        if (error.message.includes('JWT') || error.message.includes('token')) {
          // Handle auth-specific errors differently - might need token refresh
          this.handleAuthError(error);
          return;
        }
        
        this.handleConnectionError();
        return;
      }
      
      // If we get here, connection is successful
      if (this.status !== 'online') {
        toast.success("Conexão restabelecida!");
      }
      this.updateStatus('online');
      this.retryCount = 0;
    } catch (error) {
      console.error('Connection check error:', error);
      this.handleConnectionError();
    }
  }

  private handleConnectionError() {
    if (this.status === 'online') {
      // Just transitioned to problem state
      this.updateStatus('reconnecting');
      toast.warning("Problemas de conexão detectados. Tentando reconectar...");
      this.scheduleRetry();
    } else if (this.status === 'reconnecting') {
      // Already in reconnecting state, schedule another retry
      this.scheduleRetry();
    }
  }

  private handleAuthError(error: any) {
    console.warn('Authentication error detected:', error);
    // We could trigger a token refresh here or notify user they need to login again
    toast.error("Problema de autenticação. Por favor, tente fazer login novamente.");
  }

  private scheduleRetry() {
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
    }
    
    if (this.retryCount >= this.maxRetries) {
      this.updateStatus('offline');
      toast.error("Não foi possível estabelecer conexão. Por favor, verifique sua internet.");
      return;
    }
    
    // Exponential backoff
    const delay = Math.min(1000 * Math.pow(2, this.retryCount), 30000); // Max 30 seconds
    this.retryCount++;
    
    console.log(`Scheduling connection retry ${this.retryCount} in ${delay}ms`);
    this.retryTimeout = window.setTimeout(() => this.checkConnection(), delay);
  }

  private updateStatus(newStatus: ConnectionStatus) {
    if (this.status === newStatus) {
      return;
    }
    
    console.log(`Connection status changed: ${this.status} -> ${newStatus}`);
    this.status = newStatus;
    
    // Notify all listeners
    this.listeners.forEach(listener => {
      try {
        listener(newStatus);
      } catch (err) {
        console.error('Error in connection status listener:', err);
      }
    });
  }

  // Public methods
  public getStatus(): ConnectionStatus {
    return this.status;
  }

  public isOnline(): boolean {
    return this.status === 'online';
  }

  public addStatusListener(listener: (status: ConnectionStatus) => void): () => void {
    this.listeners.push(listener);
    
    // Return a function to remove the listener
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  public async forceCheck(): Promise<boolean> {
    await this.checkConnection();
    return this.isOnline();
  }
}

// Create a singleton instance
export const connectionManager = new ConnectionManager();
