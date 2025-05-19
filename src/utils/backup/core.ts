
/**
 * Core backup system functionality
 */
import { localDB } from '../indexedDB';
import { toast } from "sonner";
import { 
  BACKUP_STORE,
  BackupMetadata, 
  Backup, 
  DEFAULT_ENTITIES
} from './types';
import { rotateAutoBackups } from './utils';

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
    const entitiesToBackup = entities || DEFAULT_ENTITIES;
    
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
        // Ensure item has an id property before deleting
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
