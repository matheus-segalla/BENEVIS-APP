
// Classe auxiliar básica para IndexedDB
export class IndexedDBStorage {
  private dbName: string;
  private version: number;
  private db: IDBDatabase | null = null;
  private initPromise: Promise<boolean> | null = null;
  private initializationComplete = false;

  constructor(dbName: string, version: number = 1) {
    this.dbName = dbName;
    this.version = version;
  }

  async init(stores: { name: string, keyPath: string }[]): Promise<boolean> {
    // If already initialized, return immediately
    if (this.initializationComplete) {
      console.log(`IndexedDB ${this.dbName} already initialized.`);
      return true;
    }
    
    // If initialization is in progress, wait for it
    if (this.initPromise) {
      console.log(`IndexedDB ${this.dbName} initialization already in progress, waiting...`);
      return this.initPromise;
    }
    
    // Start initialization
    console.log(`Initializing IndexedDB ${this.dbName}...`);
    this.initPromise = new Promise<boolean>((resolve, reject) => {
      try {
        const request = indexedDB.open(this.dbName, this.version);
  
        request.onerror = (event) => {
          console.error("IndexedDB error:", request.error);
          this.initPromise = null;
          reject(request.error || new Error("Unknown IndexedDB error"));
        };
  
        request.onupgradeneeded = (event) => {
          console.log(`IndexedDB ${this.dbName} upgrade needed, creating stores...`);
          const db = request.result;
          
          // Criar stores conforme necessário
          stores.forEach(store => {
            if (!db.objectStoreNames.contains(store.name)) {
              console.log(`Creating store: ${store.name}`);
              db.createObjectStore(store.name, { keyPath: store.keyPath });
            }
          });
          
          // Create a special store to track all stores
          if (!db.objectStoreNames.contains('__stores')) {
            const storesList = db.createObjectStore('__stores', { keyPath: 'name' });
            // Initialize with current stores
            const transaction = (event.target as IDBOpenDBRequest).transaction;
            if (transaction) {
              const storesStore = transaction.objectStore('__stores');
              stores.forEach(store => {
                storesStore.add({ name: store.name, created: new Date().toISOString() });
              });
            }
          }
        };
  
        request.onsuccess = (event) => {
          console.log(`IndexedDB ${this.dbName} opened successfully`);
          this.db = request.result;
          this.initializationComplete = true;
          
          // Listen for close events to reset initialization state
          this.db.onclose = () => {
            console.log(`IndexedDB ${this.dbName} connection closed`);
            this.db = null;
            this.initializationComplete = false;
            this.initPromise = null;
          };
          
          // Listen for version change events (another tab/window upgraded the db)
          this.db.onversionchange = () => {
            console.log(`IndexedDB ${this.dbName} version changed in another tab`);
            if (this.db) {
              this.db.close();
              this.db = null;
              this.initializationComplete = false;
              this.initPromise = null;
            }
          };
          
          resolve(true);
        };
      } catch (error) {
        console.error(`Error during IndexedDB ${this.dbName} initialization:`, error);
        this.initPromise = null;
        reject(error);
      }
    });
    
    return this.initPromise;
  }

  async put<T>(storeName: string, data: T): Promise<T> {
    if (!this.initializationComplete) {
      await this.checkInitialization();
    }
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error("Database not initialized"));
        return;
      }

      const transaction = this.db.transaction([storeName], "readwrite");
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(data);
    });
  }

  async get<T>(storeName: string, key: string | number): Promise<T | null> {
    if (!this.initializationComplete) {
      await this.checkInitialization();
    }
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error("Database not initialized"));
        return;
      }

      const transaction = this.db.transaction([storeName], "readonly");
      const store = transaction.objectStore(storeName);
      const request = store.get(key);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  async getAll<T>(storeName: string): Promise<T[]> {
    if (!this.initializationComplete) {
      await this.checkInitialization();
    }
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error("Database not initialized"));
        return;
      }

      const transaction = this.db.transaction([storeName], "readonly");
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || []);
    });
  }

  async delete(storeName: string, key: string | number): Promise<boolean> {
    if (!this.initializationComplete) {
      await this.checkInitialization();
    }
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error("Database not initialized"));
        return;
      }

      const transaction = this.db.transaction([storeName], "readwrite");
      const store = transaction.objectStore(storeName);
      const request = store.delete(key);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(true);
    });
  }
  
  // Helper method to check initialization status
  private async checkInitialization() {
    if (this.db) return true;
    
    // If we have an existing initialization promise, wait for it
    if (this.initPromise) {
      return this.initPromise;
    }
    
    // Otherwise, throw an error - initialization should be explicit
    throw new Error("Database not initialized. Call init() first.");
  }
}

// Exporta uma instância singleton para uso em toda a aplicação
export const localDB = new IndexedDBStorage("constroShopDB", 1);
