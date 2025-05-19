
/**
 * Simplified backup system that uses direct file exports
 * This file replaces the complex backup implementation with a simpler approach
 */

// Re-export the data export functionality with backwards compatible naming
export * from './dataExport';

// For backwards compatibility with existing code
import { exportDataToFile, importDataFromFile, DEFAULT_ENTITIES } from './dataExport';

// Initialize function kept for backwards compatibility
export const initBackupSystem = async (): Promise<boolean> => {
  console.log('Backup system initialized in simplified mode');
  return true;
};

// Create backup function for backwards compatibility
export const createBackup = async (name?: string, entities?: string[]): Promise<any> => {
  return await exportDataToFile({
    entities: entities || DEFAULT_ENTITIES,
    fileName: name || `Backup Manual ${new Date().toLocaleString()}`,
    includeTimestamp: true
  });
};

// Get all backups function for backwards compatibility
export const getAllBackups = async (): Promise<any[]> => {
  console.log('getAllBackups called - This function returns empty array in simplified mode');
  return [];
};
