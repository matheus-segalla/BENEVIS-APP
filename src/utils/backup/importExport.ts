
/**
 * Import and export functionality for backups
 */
import { toast } from "sonner";
import { Backup, BackupMetadata, BACKUP_STORE } from './types';
import { localDB } from '../indexedDB';
import { getBackup } from './core';
import { getDeviceId } from './deviceAuth';

// Export a backup as a JSON file
export function exportBackupToFile(backup: Backup): void {
  try {
    // Add device identifier to metadata
    const exportBackup = {
      ...backup,
      metadata: {
        ...backup.metadata,
        exportedBy: getDeviceId(),
        exportedAt: new Date().toISOString()
      }
    };
    
    const backupJson = JSON.stringify(exportBackup, null, 2);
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
        
        // Add device identifier 
        backup.metadata.importedBy = getDeviceId();
        backup.metadata.importedAt = new Date().toISOString();
        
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

// Preview backup data without importing
export async function previewBackupFromFile(file: File): Promise<Backup | null> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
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
        
        resolve(backup);
      } catch (error) {
        console.error("Error previewing backup:", error);
        reject(error);
      }
    };
    
    reader.onerror = () => {
      reject(new Error("Error reading file"));
    };
    
    reader.readAsText(file);
  });
}

// Export backup to a specific folder using File System Access API
export async function exportBackupToFolder(backup: Backup): Promise<boolean> {
  try {
    // Check if File System Access API is available
    if (!('showDirectoryPicker' in window)) {
      toast.error("Seu navegador não suporta a seleção de pastas");
      return false;
    }
    
    // Add device identifier to metadata
    const exportBackup = {
      ...backup,
      metadata: {
        ...backup.metadata,
        exportedBy: getDeviceId(),
        exportedAt: new Date().toISOString()
      }
    };
    
    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
    const filename = `${backup.metadata.name.replace(/\s+/g, '_')}_${timestamp}.json`;
    
    // Convert backup to JSON
    const backupJson = JSON.stringify(exportBackup, null, 2);
    
    try {
      // @ts-ignore - TypeScript doesn't recognize File System Access API yet
      const dirHandle = await window.showDirectoryPicker({
        id: 'backupDir',
        mode: 'readwrite',
        startIn: 'documents'
      });
      
      // Create and write to file
      const fileHandle = await dirHandle.getFileHandle(filename, { create: true });
      const writable = await fileHandle.createWritable();
      await writable.write(backupJson);
      await writable.close();
      
      // Store directory handle for future use
      try {
        localStorage.setItem('backup_directory', JSON.stringify({
          name: dirHandle.name,
          lastUsed: Date.now()
        }));
      } catch (e) {
        // Directory handle can't be serialized, just save the name
      }
      
      toast.success("Backup salvo na pasta selecionada", {
        description: filename
      });
      
      return true;
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        // User cancelled the operation
        return false;
      }
      throw err;
    }
  } catch (error) {
    console.error("Error exporting backup to folder:", error);
    toast.error("Erro ao exportar backup para pasta");
    return false;
  }
}

// Get data statistics from backup
export function getBackupStats(backup: Backup): Record<string, number> {
  const stats: Record<string, number> = {};
  
  if (!backup.data) return stats;
  
  // Count items in each entity
  for (const [entity, items] of Object.entries(backup.data)) {
    if (Array.isArray(items)) {
      stats[entity] = items.length;
    }
  }
  
  return stats;
}
