
import { localDB } from './indexedDB';
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

// Define types for our backup system
export type BackupMetadata = {
  id: string;
  createdAt: string;
  name: string;
  type: 'auto' | 'manual';
  entities: string[];
  size: number;
  version: string;
};

export type Backup = {
  metadata: BackupMetadata;
  data: Record<string, any[]>;
};

// Backup storage configuration
const BACKUP_STORE = 'backups';
const MAX_AUTO_BACKUPS = 7; // Keep last 7 daily backups

// Initialize backup system
export async function initBackupSystem(): Promise<boolean> {
  try {
    await localDB.init([
      { name: BACKUP_STORE, keyPath: 'id' },
      // Ensure other stores are initialized
      { name: 'syncQueue', keyPath: 'id' },
      { name: 'orders', keyPath: 'id' },
      { name: 'customers', keyPath: 'id' },
      { name: 'products', keyPath: 'id' },
      { name: 'accounts', keyPath: 'id' },
    ]);
    return true;
  } catch (error) {
    console.error("Failed to initialize backup system:", error);
    return false;
  }
}

// Create a backup of the entire database or specific entities
export async function createBackup(options: {
  name?: string;
  type: 'auto' | 'manual';
  entities?: string[];
}): Promise<BackupMetadata | null> {
  try {
    const { name = `Backup ${new Date().toLocaleString()}`, type, entities } = options;
    
    // Define entities to backup (default to all if not specified)
    const entitiesToBackup = entities || ['orders', 'customers', 'products', 'accounts', 'syncQueue'];
    
    // Create backup data container
    const backupData: Record<string, any[]> = {};
    let totalSize = 0;
    
    // Collect data from each entity
    for (const entity of entitiesToBackup) {
      const entityData = await localDB.getAll(entity);
      backupData[entity] = entityData;
      totalSize += JSON.stringify(entityData).length;
    }
    
    // Create backup metadata
    const metadata: BackupMetadata = {
      id: `backup_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`,
      createdAt: new Date().toISOString(),
      name,
      type,
      entities: entitiesToBackup,
      size: totalSize,
      version: '1.0',
    };
    
    // Save backup to IndexedDB
    const backup: Backup = {
      metadata,
      data: backupData,
    };
    
    await localDB.put(BACKUP_STORE, backup);
    
    // If it's an auto backup, check rotation policy
    if (type === 'auto') {
      await rotateAutoBackups();
    }
    
    console.log(`Backup created successfully: ${metadata.name}`);
    return metadata;
  } catch (error) {
    console.error("Error creating backup:", error);
    return null;
  }
}

// Rotate auto-backups to keep only the most recent ones
async function rotateAutoBackups(): Promise<void> {
  try {
    const backups = await getAllBackups();
    const autoBackups = backups.filter(b => b.type === 'auto');
    
    // Sort by creation date (newest first)
    autoBackups.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    // Remove oldest backups beyond our limit
    if (autoBackups.length > MAX_AUTO_BACKUPS) {
      const toRemove = autoBackups.slice(MAX_AUTO_BACKUPS);
      for (const backup of toRemove) {
        await deleteBackup(backup.id);
      }
    }
  } catch (error) {
    console.error("Error rotating backups:", error);
  }
}

// Get all backups metadata
export async function getAllBackups(): Promise<BackupMetadata[]> {
  try {
    const backups = await localDB.getAll<Backup>(BACKUP_STORE);
    return backups.map(backup => backup.metadata);
  } catch (error) {
    console.error("Error fetching backups:", error);
    return [];
  }
}

// Get a specific backup by ID
export async function getBackup(id: string): Promise<Backup | null> {
  try {
    return await localDB.get<Backup>(BACKUP_STORE, id);
  } catch (error) {
    console.error(`Error fetching backup ${id}:`, error);
    return null;
  }
}

// Delete a backup
export async function deleteBackup(id: string): Promise<boolean> {
  try {
    await localDB.delete(BACKUP_STORE, id);
    return true;
  } catch (error) {
    console.error(`Error deleting backup ${id}:`, error);
    return false;
  }
}

// Restore from a backup
export async function restoreFromBackup(backupId: string): Promise<boolean> {
  try {
    const backup = await getBackup(backupId);
    if (!backup) {
      throw new Error("Backup not found");
    }
    
    // Restore each entity
    for (const [entity, data] of Object.entries(backup.data)) {
      // Clear existing data
      const existingData = await localDB.getAll(entity);
      for (const item of existingData) {
        // Fixed: Add proper type checking and type guard for item with 'id'
        if (item && typeof item === 'object' && 'id' in item) {
          await localDB.delete(entity, item.id as string | number);
        }
      }
      
      // Insert backup data
      for (const item of data) {
        await localDB.put(entity, item);
      }
    }
    
    console.log(`Successfully restored from backup: ${backup.metadata.name}`);
    return true;
  } catch (error) {
    console.error("Error restoring from backup:", error);
    return false;
  }
}

// Export a backup as a JSON file
export function exportBackupToFile(backup: Backup): void {
  try {
    const backupJson = JSON.stringify(backup, null, 2);
    const blob = new Blob([backupJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    // Create download link and trigger download
    const a = document.createElement('a');
    a.href = url;
    a.download = `${backup.metadata.name.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Error exporting backup:", error);
    toast.error("Erro ao exportar backup");
  }
}

// Import a backup from a JSON file
export async function importBackupFromFile(file: File): Promise<BackupMetadata | null> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async (event) => {
      try {
        if (!event.target?.result) {
          throw new Error("Failed to read file");
        }
        
        const backupJson = event.target.result as string;
        const backup = JSON.parse(backupJson) as Backup;
        
        // Validate backup structure
        if (!backup.metadata || !backup.data) {
          throw new Error("Invalid backup format");
        }
        
        // Generate a new ID for the imported backup
        backup.metadata.id = `imported_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
        backup.metadata.createdAt = new Date().toISOString();
        
        // Save to IndexedDB
        await localDB.put(BACKUP_STORE, backup);
        
        resolve(backup.metadata);
      } catch (error) {
        console.error("Error importing backup:", error);
        reject(error);
      }
    };
    
    reader.onerror = () => {
      reject(new Error("Error reading file"));
    };
    
    reader.readAsText(file);
  });
}

// Create daily automatic backup
export async function createDailyBackup(): Promise<BackupMetadata | null> {
  try {
    const today = new Date().toLocaleDateString();
    const backupName = `Backup Diário ${today}`;
    
    return await createBackup({
      name: backupName,
      type: 'auto',
    });
  } catch (error) {
    console.error("Error creating daily backup:", error);
    return null;
  }
}

// Schedule daily backups
export function scheduleDailyBackups(): void {
  // Check if we've already created a backup today
  const checkAndCreateDailyBackup = async () => {
    try {
      const backups = await getAllBackups();
      const today = new Date().toLocaleDateString();
      
      // Check if we already have a backup from today
      const todayBackup = backups.find(b => {
        const backupDate = new Date(b.createdAt).toLocaleDateString();
        return backupDate === today && b.type === 'auto';
      });
      
      if (!todayBackup) {
        await createDailyBackup();
      }
    } catch (error) {
      console.error("Error in scheduled backup check:", error);
    }
  };
  
  // Check immediately when app starts
  checkAndCreateDailyBackup();
  
  // Then check periodically (every 6 hours)
  setInterval(checkAndCreateDailyBackup, 6 * 60 * 60 * 1000);
}

// Export backup to Supabase Storage (if online)
export async function exportBackupToCloud(backupId: string): Promise<boolean> {
  try {
    if (!navigator.onLine) {
      throw new Error("You are offline. Can't export to cloud.");
    }
    
    const backup = await getBackup(backupId);
    if (!backup) {
      throw new Error("Backup not found");
    }
    
    // Compress the backup data (simple serialization for now)
    const backupData = JSON.stringify(backup);
    
    // Upload to Supabase storage
    const filename = `backup_${backup.metadata.id}.json`;
    const { error } = await supabase.storage
      .from('backups')
      .upload(filename, backupData);
    
    if (error) {
      throw error;
    }
    
    return true;
  } catch (error) {
    console.error("Error exporting backup to cloud:", error);
    return false;
  }
}

// Format bytes to human-readable size
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
