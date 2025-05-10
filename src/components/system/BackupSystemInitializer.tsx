
import { useEffect } from 'react';
import { initBackupSystem, scheduleDailyBackups } from '@/utils/backup';
import { toast } from 'sonner';
import { localDB } from '@/utils/indexedDB';

/**
 * Component that initializes the backup system when the application loads
 * This is useful for mounting in the main App component
 */
const BackupSystemInitializer = () => {
  useEffect(() => {
    const initializeBackup = async () => {
      try {
        // Initialize IndexedDB first
        await localDB.init([
          { name: 'syncQueue', keyPath: 'id' },
          { name: 'orders', keyPath: 'id' },
          { name: 'customers', keyPath: 'id' },
          { name: 'products', keyPath: 'id' },
          { name: 'accounts', keyPath: 'id' },
          { name: 'backups', keyPath: 'id' }, // Ensure backup store is initialized
        ]);

        console.log('IndexedDB initialized successfully');
        
        // Then initialize backup system
        console.log('Initializing backup system...');
        await initBackupSystem();
        scheduleDailyBackups();
        console.log('Backup system initialized successfully');
      } catch (error) {
        console.error('Failed to initialize backup system:', error);
        toast.error('Erro ao inicializar sistema de backup');
      }
    };

    initializeBackup();
  }, []);

  // This component doesn't render anything
  return null;
};

export default BackupSystemInitializer;
