
import { useState, useEffect } from 'react';
import { toast } from "sonner";
import {
  initBackupSystem,
  createBackup as createBackupCore,
  getAllBackups,
  getBackup,
  deleteBackup as deleteBackupCore,
  restoreFromBackup,
  exportBackupToFile,
  importBackupFromFile,
  scheduleDailyBackups,
  exportBackupToCloud,
  BackupMetadata
} from '@/utils/backup';

export const useBackupSystem = () => {
  const [backups, setBackups] = useState<BackupMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<BackupMetadata | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize backup system
  useEffect(() => {
    let isMounted = true;
    const initialize = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Check if IndexedDB is already initialized via global flag
        if ((window as any).__DB_INITIALIZED__) {
          console.log('IndexedDB already initialized in useBackupSystem');
        } else {
          console.log('IndexedDB not initialized yet in useBackupSystem, waiting...');
          // We'll rely on the BackupSystemInitializer to do this work
        }
        
        const success = await initBackupSystem();
        if (success && isMounted) {
          setInitialized(true);
          await loadBackups();
          // Schedule daily backups
          scheduleDailyBackups();
        }
      } catch (error) {
        console.error("Error initializing backup system in useBackupSystem:", error);
        if (isMounted) {
          setError(error instanceof Error ? error.message : "Erro desconhecido");
          toast.error("Erro ao inicializar sistema de backup");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };
    
    initialize();
    
    return () => {
      isMounted = false;
    };
  }, []);

  // Load all backups
  const loadBackups = async () => {
    try {
      setIsLoading(true);
      const backupsList = await getAllBackups();
      // Sort by creation date (newest first)
      backupsList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setBackups(backupsList);
    } catch (error) {
      console.error("Error loading backups:", error);
      toast.error("Erro ao carregar backups");
    } finally {
      setIsLoading(false);
    }
  };

  // Create a new backup
  const createBackup = async (name?: string, entities?: string[]) => {
    try {
      setIsCreating(true);
      const metadata = await createBackupCore({
        name: name || `Backup Manual ${new Date().toLocaleString()}`,
        type: 'manual',
        entities
      });
      
      if (metadata) {
        toast.success("Backup criado com sucesso");
        await loadBackups();
        return metadata;
      } else {
        toast.error("Não foi possível criar o backup");
        return null;
      }
    } catch (error) {
      console.error("Error creating backup:", error);
      toast.error("Erro ao criar backup");
      return null;
    } finally {
      setIsCreating(false);
    }
  };

  // Delete a backup
  const removeBackup = async (id: string) => {
    try {
      const success = await deleteBackupCore(id);
      if (success) {
        toast.success("Backup removido com sucesso");
        await loadBackups();
        return true;
      } else {
        toast.error("Não foi possível remover o backup");
        return false;
      }
    } catch (error) {
      console.error("Error removing backup:", error);
      toast.error("Erro ao remover backup");
      return false;
    }
  };

  // Export a backup to file
  const exportBackup = async (id: string) => {
    try {
      const backup = await getBackup(id);
      if (backup) {
        exportBackupToFile(backup);
        toast.success("Backup exportado com sucesso");
        return true;
      } else {
        toast.error("Backup não encontrado");
        return false;
      }
    } catch (error) {
      console.error("Error exporting backup:", error);
      toast.error("Erro ao exportar backup");
      return false;
    }
  };

  // Import a backup from file
  const importBackup = async (file: File) => {
    try {
      const metadata = await importBackupFromFile(file);
      if (metadata) {
        toast.success("Backup importado com sucesso");
        await loadBackups();
        return metadata;
      } else {
        toast.error("Não foi possível importar o backup");
        return null;
      }
    } catch (error) {
      console.error("Error importing backup:", error);
      toast.error("Erro ao importar backup");
      return null;
    }
  };

  // Restore from a backup
  const restoreBackup = async (id: string) => {
    try {
      setIsRestoring(true);
      const success = await restoreFromBackup(id);
      if (success) {
        toast.success("Dados restaurados com sucesso");
        return true;
      } else {
        toast.error("Erro ao restaurar dados");
        return false;
      }
    } catch (error) {
      console.error("Error restoring backup:", error);
      toast.error("Erro ao restaurar backup");
      return false;
    } finally {
      setIsRestoring(false);
    }
  };

  // Send backup to the cloud
  const cloudExportBackup = async (id: string) => {
    try {
      const success = await exportBackupToCloud(id);
      if (success) {
        toast.success("Backup enviado para a nuvem com sucesso");
        return true;
      } else {
        toast.error("Erro ao enviar backup para a nuvem");
        return false;
      }
    } catch (error) {
      console.error("Error exporting to cloud:", error);
      toast.error("Erro ao enviar para a nuvem");
      return false;
    }
  };

  return {
    backups,
    isLoading,
    isRestoring,
    isCreating,
    initialized,
    error,
    selectedBackup,
    setSelectedBackup,
    loadBackups,
    createBackup,
    deleteBackup: removeBackup,
    exportBackup,
    importBackup,
    restoreBackup,
    cloudExportBackup
  };
};
