import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

// Connection status types
export type ConnectionStatus = 'online' | 'offline' | 'reconnecting' | 'unknown';

// Connection manager class
class ConnectionManager {
  private status: ConnectionStatus = 'unknown';
  private retryCount: number = 0;
  private maxRetries: number = 5;
  private listeners: ((status: ConnectionStatus) => void)[] = [];
  private retryTimeout: number | null = null;
  private lastPingTime: number = 0;
  private checkInterval: number | null = null;
  private lastErrorMessage: string = '';
  private connectionErrors: { time: number, error: string }[] = [];

  constructor() {
    this.setupEventListeners();
    this.checkConnection();
  }

  private setupEventListeners() {
    // Listen for online/offline browser events
    window.addEventListener('online', () => this.handleOnline());
    window.addEventListener('offline', () => this.handleOffline());
    
    // Check connection status less frequently - every 60 seconds instead of 30
    this.checkInterval = window.setInterval(() => this.checkConnection(), 60000);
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
      if (now - this.lastPingTime < 10000) { // No more than once every 10 seconds (increased from 5)
        return;
      }
      this.lastPingTime = now;

      // More robust connection check
      const startTime = performance.now();
      const { error } = await supabase.from('products').select('count', { count: 'exact', head: true });
      const endTime = performance.now();
      const responseTime = endTime - startTime;
      
      if (error) {
        console.warn(`Connection check failed (${responseTime.toFixed(0)}ms):`, error.message);
        this.lastErrorMessage = error.message;
        this.trackConnectionError(error.message);
        this.handleConnectionError();
        return;
      }
      
      console.log(`Connection check successful (${responseTime.toFixed(0)}ms)`);
      
      // If we get here, connection is successful
      if (this.status !== 'online') {
        toast.success("Conexão restabelecida!");
      }
      this.updateStatus('online');
      this.retryCount = 0;
      this.connectionErrors = [];
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      console.error('Connection check error:', errorMessage);
      this.lastErrorMessage = errorMessage;
      this.trackConnectionError(errorMessage);
      this.handleConnectionError();
    }
  }

  private trackConnectionError(errorMessage: string) {
    // Keep last 5 errors
    this.connectionErrors.push({ 
      time: Date.now(),
      error: errorMessage
    });
    
    // Trim to keep only last 5
    if (this.connectionErrors.length > 5) {
      this.connectionErrors.shift();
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

  private scheduleRetry() {
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
    }
    
    if (this.retryCount >= this.maxRetries) {
      this.updateStatus('offline');
      toast.error("Não foi possível estabelecer conexão. Por favor, verifique sua internet.");
      return;
    }
    
    // Exponential backoff with larger initial delay
    const delay = Math.min(2000 * Math.pow(2, this.retryCount), 60000); // Max 60 seconds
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

  public getLastError(): string {
    return this.lastErrorMessage;
  }
  
  public getConnectionErrors(): { time: number, error: string }[] {
    return [...this.connectionErrors];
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
  
  public getDiagnosticInfo() {
    return {
      currentStatus: this.status,
      browserOnlineStatus: navigator.onLine,
      retryAttempts: this.retryCount,
      lastPingTime: new Date(this.lastPingTime).toISOString(),
      lastError: this.lastErrorMessage,
      recentErrors: this.connectionErrors,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
    };
  }
  
  // Method to clean up resources
  public cleanup() {
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
    }
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }
    window.removeEventListener('online', () => this.handleOnline());
    window.removeEventListener('offline', () => this.handleOffline());
  }
  
  // Reset connection state
  public reset() {
    this.retryCount = 0;
    this.lastErrorMessage = '';
    this.connectionErrors = [];
    this.status = 'unknown';
    this.checkConnection();
  }
}

// Create a singleton instance
export const connectionManager = new ConnectionManager();
