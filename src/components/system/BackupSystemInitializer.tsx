
import { useEffect, useState } from 'react';
import { initBackupSystem, scheduleDailyBackups } from '@/utils/backup';
import { toast } from 'sonner';
import { localDB } from '@/utils/indexedDB';

/**
 * Component that initializes the backup system when the application loads
 * This is useful for mounting in the main App component
 */
const BackupSystemInitializer = () => {
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    let isMounted = true;
    
    const initializeBackup = async () => {
      try {
        // Initialize IndexedDB first
        console.log('Initializing IndexedDB...');
        await localDB.init([
          { name: 'syncQueue', keyPath: 'id' },
          { name: 'orders', keyPath: 'id' },
          { name: 'customers', keyPath: 'id' },
          { name: 'products', keyPath: 'id' },
          { name: 'accounts', keyPath: 'id' },
          { name: 'backups', keyPath: 'id' }, // Ensure backup store is initialized
        ]);

        console.log('IndexedDB initialized successfully');
        
        // Set global flag to indicate initialization is complete
        (window as any).__DB_INITIALIZED__ = true;
        
        // Then initialize backup system only if component is still mounted
        if (isMounted) {
          console.log('Initializing backup system...');
          await initBackupSystem();
          scheduleDailyBackups();
          console.log('Backup system initialized successfully');
          setInitialized(true);
        }
      } catch (error) {
        console.error('Failed to initialize backup system:', error);
        toast.error('Erro ao inicializar sistema de backup');
      }
    };

    // Only initialize if it hasn't been initialized yet
    if (!(window as any).__DB_INITIALIZED__) {
      initializeBackup();
    } else {
      console.log('IndexedDB already initialized, skipping initialization');
      setInitialized(true);
    }
    
    return () => {
      isMounted = false;
    };
  }, []);

  // This component doesn't render anything
  return null;
};

export default BackupSystemInitializer;
