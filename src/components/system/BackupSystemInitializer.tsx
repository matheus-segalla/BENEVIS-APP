
import { useEffect } from 'react';
import { initBackupSystem, scheduleDailyBackups } from '@/utils/backupSystem';
import { toast } from 'sonner';

/**
 * Component that initializes the backup system when the application loads
 * This is useful for mounting in the main App component
 */
const BackupSystemInitializer = () => {
  useEffect(() => {
    const initializeBackup = async () => {
      try {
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
