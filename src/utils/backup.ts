

/**
 * Simplified backup system that uses direct file exports
 * This file replaces the complex backup implementation with a simpler approach
 */

// Re-export the data export functionality with backwards compatible naming
export * from './dataExport';

// For backwards compatibility with existing code
import { exportDataToFile, importDataFromFile, DEFAULT_ENTITIES } from './dataExport';
import { localDB } from './indexedDB';
import { toast } from 'sonner';
import { getDeviceId } from './backup/deviceAuth';

// Define a mock backup store name for storing backup metadata
const BACKUP_STORE = 'backups';

// Initialize function kept for backwards compatibility
export const initBackupSystem = async (): Promise<boolean> => {
  console.log('Backup system initialized in simplified mode');
  try {
    // Ensure the backup store exists
    if (!(window as any).__DB_INITIALIZED__) {
      console.warn('IndexedDB not initialized when initializing backup system');
      return false;
    }
    
    // Check if the backup store exists, create it if not
    // Fixed to use existing methods in IndexedDBStorage
    const existingStores = await localDB.getAll('__stores');
    const storeExists = existingStores.some((store: any) => store && typeof store === 'object' && 'name' in store && store.name === BACKUP_STORE);
    
    if (!storeExists) {
      // Initialize our DB with the backup store
      await localDB.init([
        { name: BACKUP_STORE, keyPath: 'id' }
      ]);
    }
    
    return true;
  } catch (error) {
    console.error('Error initializing backup system:', error);
    return false;
  }
};

// Create backup function for backwards compatibility
export const createBackup = async (name?: string, entities?: string[]): Promise<any> => {
  try {
    const timestamp = new Date().toISOString();
    const backupName = name || `Backup Manual ${new Date().toLocaleString()}`;
    const backupEntities = entities || DEFAULT_ENTITIES;
    
    // Export data to a file
    const result = await exportDataToFile({
      entities: backupEntities,
      fileName: backupName,
      includeTimestamp: true
    });
    
    // Create backup metadata
    const backupMetadata = {
      id: `backup_${Date.now()}`,
      name: backupName,
      createdAt: timestamp,
      type: 'manual',
      size: JSON.stringify(result).length,
      entities: backupEntities,
      deviceId: getDeviceId()
    };
    
    // Store backup metadata
    await localDB.put(BACKUP_STORE, backupMetadata);
    
    // Return the metadata
    return backupMetadata;
  } catch (error) {
    console.error('Error creating backup:', error);
    toast.error('Erro ao criar backup');
    return null;
  }
};

// Get all backups function for backwards compatibility
export const getAllBackups = async (): Promise<any[]> => {
  try {
    // Get all backup metadata from IndexedDB
    const backups = await localDB.getAll(BACKUP_STORE);
    return backups || [];
  } catch (error) {
    console.error('Error getting backups:', error);
    return [];
  }
};

// Get backup by ID
export const getBackup = async (id: string): Promise<any> => {
  try {
    // Get backup metadata from IndexedDB
    return await localDB.get(BACKUP_STORE, id);
  } catch (error) {
    console.error('Error getting backup:', error);
    return null;
  }
};
