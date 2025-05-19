
import { useEffect, useState } from 'react';
import { initBackupSystem } from '@/utils/backup';
import { toast } from 'sonner';
import { localDB } from '@/utils/indexedDB';

/**
 * Component that initializes the backup system when the application loads
 * This is useful for mounting in the main App component
 */
const BackupSystemInitializer = () => {
  const [initialized, setInitialized] = useState(false);
  const [initializationAttempts, setInitializationAttempts] = useState(0);
  const maxAttempts = 3;

  useEffect(() => {
    let isMounted = true;
    const initTimer = setTimeout(() => initializeBackup(), 500); // Delay inicial para garantir que outros componentes já foram montados
    
    async function initializeBackup() {
      try {
        console.log(`Tentativa ${initializationAttempts + 1}/${maxAttempts} de inicialização do sistema de backup`);
        
        // Inicializar IndexedDB primeiro
        if (!localDB.isReady()) {
          console.log('Inicializando IndexedDB...');
          await localDB.init([
            { name: 'syncQueue', keyPath: 'id' },
            { name: 'orders', keyPath: 'id' },
            { name: 'customers', keyPath: 'id' },
            { name: 'products', keyPath: 'id' },
            { name: 'accounts', keyPath: 'id' },
            { name: 'backups', keyPath: 'id' },
          ]);
        }

        console.log('IndexedDB inicializado com sucesso');
        
        // Definir flag global para indicar que a inicialização está completa
        (window as any).__DB_INITIALIZED__ = true;
        
        // Então inicializar o sistema de backup apenas se o componente ainda estiver montado
        if (isMounted) {
          console.log('Inicializando sistema de backup...');
          const success = await initBackupSystem();
          
          if (success) {
            console.log('Sistema de backup inicializado com sucesso');
            if (isMounted) setInitialized(true);
          } else if (initializationAttempts < maxAttempts - 1) {
            console.log('Falha na inicialização do sistema de backup, tentando novamente...');
            if (isMounted) {
              setInitializationAttempts(prev => prev + 1);
              setTimeout(() => initializeBackup(), 1000 * (initializationAttempts + 1)); // Backoff exponencial
            }
          } else {
            console.error('Falha em todas as tentativas de inicializar o sistema de backup');
            // Continuar mesmo com falha na inicialização
            if (isMounted) setInitialized(true);
          }
        }
      } catch (error) {
        console.error('Falha ao inicializar sistema de backup:', error);
        
        if (initializationAttempts < maxAttempts - 1) {
          if (isMounted) {
            setInitializationAttempts(prev => prev + 1);
            setTimeout(() => initializeBackup(), 1000 * (initializationAttempts + 1)); // Backoff exponencial
          }
        } else {
          console.error('Falha em todas as tentativas de inicializar o sistema de backup');
          // Continuar mesmo com falha na inicialização
          if (isMounted) setInitialized(true);
        }
      }
    }
    
    return () => {
      isMounted = false;
      clearTimeout(initTimer);
    };
  }, [initializationAttempts]);

  // Este componente não renderiza nada
  return null;
};

export default BackupSystemInitializer;
