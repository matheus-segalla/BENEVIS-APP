// Classe auxiliar para IndexedDB com melhorias de gerenciamento de estado
export class IndexedDBStorage {
  private dbName: string;
  private version: number;
  private db: IDBDatabase | null = null;
  private initPromise: Promise<boolean> | null = null;
  private initializationComplete = false;
  private connectionActive = false;
  private initializeQueue: Array<{
    resolve: (value: boolean) => void;
    reject: (reason: any) => void;
  }> = [];
  private initAttempts = 0;
  private maxInitAttempts = 3;

  constructor(dbName: string, version: number = 1) {
    this.dbName = dbName;
    this.version = version;
    console.log(`IndexedDB Storage criado: ${dbName} (v${version})`);
  }

  async init(stores: { name: string, keyPath: string }[]): Promise<boolean> {
    // Se já inicializado, retorna imediatamente
    if (this.initializationComplete && this.db) {
      console.log(`IndexedDB ${this.dbName} já inicializado.`);
      return true;
    }
    
    // Se a inicialização estiver em andamento, aguarda por ela
    if (this.initPromise) {
      console.log(`IndexedDB ${this.dbName} inicialização já em andamento, aguardando...`);
      return this.initPromise;
    }
    
    // Limitar tentativas de inicialização
    if (this.initAttempts >= this.maxInitAttempts) {
      console.error(`Número máximo de tentativas de inicialização (${this.maxInitAttempts}) excedido`);
      return false;
    }
    
    this.initAttempts++;
    
    // Inicia inicialização
    console.log(`Inicializando IndexedDB ${this.dbName} (tentativa ${this.initAttempts})...`);
    
    // Criar uma nova Promise para a inicialização
    this.initPromise = new Promise<boolean>((resolve, reject) => {
      try {
        // Se não temos IndexedDB disponível (ex: modo privado do Safari)
        if (!window.indexedDB) {
          console.error("IndexedDB não disponível neste navegador/modo");
          this.initPromise = null;
          reject(new Error("IndexedDB não disponível"));
          return;
        }
        
        // Definir um timeout para a operação
        const timeout = setTimeout(() => {
          console.error(`Timeout ao abrir IndexedDB ${this.dbName}`);
          this.initPromise = null;
          reject(new Error("Timeout ao conectar ao IndexedDB"));
        }, 10000); // 10 segundos de timeout
        
        // Abrir conexão com o banco
        const request = indexedDB.open(this.dbName, this.version);
  
        request.onerror = (event) => {
          clearTimeout(timeout);
          const error = request.error || new Error("Erro desconhecido do IndexedDB");
          console.error("Erro de IndexedDB:", error);
          this.initPromise = null;
          this.connectionActive = false;
          reject(error);
        };
  
        request.onupgradeneeded = (event) => {
          console.log(`IndexedDB ${this.dbName} necessário upgrade, criando stores...`);
          const db = request.result;
          
          try {
            // Criar stores conforme necessário
            stores.forEach(store => {
              if (!db.objectStoreNames.contains(store.name)) {
                console.log(`Criando store: ${store.name}`);
                db.createObjectStore(store.name, { keyPath: store.keyPath });
              }
            });
            
            // Criar um store especial para rastrear todos os stores
            if (!db.objectStoreNames.contains('__stores')) {
              const storesList = db.createObjectStore('__stores', { keyPath: 'name' });
              
              // Inicializar com os stores atuais
              const transaction = (event.target as IDBOpenDBRequest).transaction;
              if (transaction) {
                const storesStore = transaction.objectStore('__stores');
                stores.forEach(store => {
                  storesStore.add({ name: store.name, created: new Date().toISOString() });
                });
              }
            }
          } catch (error) {
            // Capturar erros durante a atualização
            console.error(`Erro durante upgrade do IndexedDB ${this.dbName}:`, error);
          }
        };
  
        request.onsuccess = (event) => {
          clearTimeout(timeout);
          console.log(`IndexedDB ${this.dbName} aberto com sucesso`);
          this.db = request.result;
          this.connectionActive = true;
          this.initializationComplete = true;
          
          // Definir listeners para eventos
          this.setupEventListeners();
          
          // Resolver a Promise atual e todas as Promises na fila
          resolve(true);
          this.resolveInitQueue(true);
          
          // Redefinir contador de tentativas após sucesso
          this.initAttempts = 0;
          
          // Definir flag global
          (window as any).__DB_INITIALIZED__ = true;
          console.log("Flag global __DB_INITIALIZED__ definida como true");
        };
      } catch (error) {
        console.error(`Erro durante inicialização do IndexedDB ${this.dbName}:`, error);
        this.initPromise = null;
        this.connectionActive = false;
        reject(error);
      }
    }).catch(err => {
      // Garantir que a promessa de inicialização seja limpa em caso de erro
      this.initPromise = null;
      console.error(`Erro capturado durante inicialização do IndexedDB ${this.dbName}:`, err);
      return false;
    });
    
    return this.initPromise;
  }

  // Configurar listeners de eventos para a conexão
  private setupEventListeners() {
    if (!this.db) return;
    
    // Ouvir eventos de fechamento para redefinir o estado de inicialização
    this.db.onclose = () => {
      console.log(`Conexão com IndexedDB ${this.dbName} fechada`);
      this.db = null;
      this.initializationComplete = false;
      this.connectionActive = false;
      this.initPromise = null;
    };
    
    // Ouvir eventos de alteração de versão (outra aba/janela atualizou o db)
    this.db.onversionchange = () => {
      console.log(`Versão do IndexedDB ${this.dbName} alterada em outra aba`);
      if (this.db) {
        this.db.close();
        this.db = null;
        this.initializationComplete = false;
        this.connectionActive = false;
        this.initPromise = null;
      }
    };
  }

  // Resolver todas as Promises na fila de inicialização
  private resolveInitQueue(success: boolean) {
    while (this.initializeQueue.length > 0) {
      const item = this.initializeQueue.shift();
      if (item) {
        if (success) {
          item.resolve(true);
        } else {
          item.reject(new Error("Falha na inicialização do IndexedDB"));
        }
      }
    }
  }

  // Adicionar uma Promise à fila de inicialização
  private enqueueInitPromise(): Promise<boolean> {
    return new Promise<boolean>((resolve, reject) => {
      this.initializeQueue.push({ resolve, reject });
    });
  }

  // Método put melhorado com verificação de inicialização
  async put<T>(storeName: string, data: T): Promise<T> {
    await this.checkInitialization();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error("Banco de dados não inicializado"));
        return;
      }

      try {
        const transaction = this.db.transaction([storeName], "readwrite");
        const store = transaction.objectStore(storeName);
        const request = store.put(data);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(data);
      } catch (error) {
        console.error(`Erro ao executar put em ${storeName}:`, error);
        reject(error);
      }
    });
  }

  // Método get melhorado com verificação de inicialização
  async get<T>(storeName: string, key: string | number): Promise<T | null> {
    await this.checkInitialization();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error("Banco de dados não inicializado"));
        return;
      }

      try {
        const transaction = this.db.transaction([storeName], "readonly");
        const store = transaction.objectStore(storeName);
        const request = store.get(key);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result || null);
      } catch (error) {
        console.error(`Erro ao executar get em ${storeName}:`, error);
        reject(error);
      }
    });
  }

  // Método getAll melhorado com verificação de inicialização
  async getAll<T>(storeName: string): Promise<T[]> {
    await this.checkInitialization();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error("Banco de dados não inicializado"));
        return;
      }

      try {
        const transaction = this.db.transaction([storeName], "readonly");
        const store = transaction.objectStore(storeName);
        const request = store.getAll();

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result || []);
      } catch (error) {
        console.error(`Erro ao executar getAll em ${storeName}:`, error);
        reject(error);
      }
    });
  }

  // Método delete melhorado com verificação de inicialização
  async delete(storeName: string, key: string | number): Promise<boolean> {
    await this.checkInitialization();
    
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error("Banco de dados não inicializado"));
        return;
      }

      try {
        const transaction = this.db.transaction([storeName], "readwrite");
        const store = transaction.objectStore(storeName);
        const request = store.delete(key);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(true);
      } catch (error) {
        console.error(`Erro ao executar delete em ${storeName}:`, error);
        reject(error);
      }
    });
  }
  
  // Método auxiliar para verificar o status de inicialização
  private async checkInitialization(): Promise<boolean> {
    if (this.db && this.initializationComplete) {
      return true;
    }
    
    // Se temos uma inicialização em andamento, aguarde por ela
    if (this.initPromise) {
      return this.initPromise;
    }
    
    // Se a DB foi fechada e precisamos reabrir
    if (!this.db && this.connectionActive === false) {
      console.log(`Tentando reinicializar IndexedDB ${this.dbName}...`);
      return this.init([]);
    }
    
    // Se DB ainda não foi inicializada e não há tentativa em andamento, adicione à fila
    return this.enqueueInitPromise();
  }
  
  // Verificar se o banco está aberto e pronto para uso
  isReady(): boolean {
    return this.db !== null && this.initializationComplete;
  }
  
  // Fechar conexão explicitamente com limpeza de estado
  close(): void {
    if (this.db) {
      console.log(`Fechando conexão com IndexedDB ${this.dbName}`);
      this.db.close();
      this.db = null;
      this.initializationComplete = false;
      this.connectionActive = false;
      this.initPromise = null;
      this.initAttempts = 0;
      this.initializeQueue = [];
    }
  }
}

// Exporta uma instância singleton para uso em toda a aplicação
export const localDB = new IndexedDBStorage("constroShopDB", 1);

// Inicializar automaticamente com tratamento de erros
console.log("Tentando inicialização automática do IndexedDB...");
localDB.init([]).catch(err => {
  console.warn("Erro na inicialização automática do IndexedDB:", err);
  // Não tenta novamente automaticamente, deixa que o código de aplicação decida quando tentar
});
