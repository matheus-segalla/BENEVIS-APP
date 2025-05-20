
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
  private checkInterval: number | null = null;
  private onlineHandler: (() => void) | null = null;
  private offlineHandler: (() => void) | null = null;
  private logsCount: Record<string, number> = {};

  constructor() {
    this.setupEventListeners();
    this.checkConnection();
  }

  private setupEventListeners() {
    // Store handlers as instance properties so we can properly remove them later
    this.onlineHandler = () => this.handleOnline();
    this.offlineHandler = () => this.handleOffline();
    
    // Add event listeners
    window.addEventListener('online', this.onlineHandler);
    window.addEventListener('offline', this.offlineHandler);
    
    // Check connection status less frequently - every 3 minutes instead of 1 minute
    this.checkInterval = window.setInterval(() => this.checkConnection(), 180000);
  }

  private handleOnline() {
    this.logWithThrottle('Browser reports online status');
    this.checkConnection();
  }

  private handleOffline() {
    this.logWithThrottle('Browser reports offline status');
    this.updateStatus('offline');
  }

  // Throttle repeated logs
  private logWithThrottle(message: string) {
    const now = Date.now();
    const lastLog = this.logsCount[message] || 0;
    
    if (now - lastLog > 10000) { // Only log once every 10 seconds
      console.log(message);
      this.logsCount[message] = now;
    }
  }

  private async checkConnection(showToast: boolean = true) {
    try {
      // Prevent too frequent checks
      const now = Date.now();
      if (now - this.lastPingTime < 15000) { // No more than once every 15 seconds (increased from 10)
        return;
      }
      this.lastPingTime = now;

      // Simplified connection check
      const { error } = await supabase.from('products').select('count', { count: 'exact', head: true });
      
      if (error) {
        this.logWithThrottle('Connection check failed: ' + error.message);
        this.handleConnectionError();
        return;
      }
      
      // If we get here, connection is successful
      if (this.status !== 'online') {
        if (showToast) {
          toast.success("Conexão restabelecida!");
        }
      }
      this.updateStatus('online');
      this.retryCount = 0;
    } catch (error) {
      this.logWithThrottle('Connection check error: ' + error);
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

  private scheduleRetry() {
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
    }
    
    if (this.retryCount >= this.maxRetries) {
      this.updateStatus('offline');
      toast.error("Não foi possível estabelecer conexão. Por favor, verifique sua internet.");
      return;
    }
    
    // Exponential backoff with larger initial delay and maximum of 2 minutes
    const delay = Math.min(3000 * Math.pow(2, this.retryCount), 120000);
    this.retryCount++;
    
    this.logWithThrottle(`Scheduling connection retry ${this.retryCount} in ${delay}ms`);
    this.retryTimeout = window.setTimeout(() => this.checkConnection(), delay);
  }

  private updateStatus(newStatus: ConnectionStatus) {
    if (this.status === newStatus) {
      return;
    }
    
    this.logWithThrottle(`Connection status changed: ${this.status} -> ${newStatus}`);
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

  public async forceCheck(showToast: boolean = true): Promise<boolean> {
    await this.checkConnection(showToast);
    return this.isOnline();
  }
  
  // Method to clean up resources
  public cleanup() {
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
    }
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }
    if (this.onlineHandler) {
      window.removeEventListener('online', this.onlineHandler);
    }
    if (this.offlineHandler) {
      window.removeEventListener('offline', this.offlineHandler);
    }
    this.listeners = [];
  }
}

// Create a singleton instance
export const connectionManager = new ConnectionManager();
