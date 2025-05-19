
/**
 * Import and export functionality for backups
 */
import { toast } from "sonner";
import { Backup, BackupMetadata, BACKUP_STORE } from './types';
import { localDB } from '../indexedDB';
import { getBackup } from './core';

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
