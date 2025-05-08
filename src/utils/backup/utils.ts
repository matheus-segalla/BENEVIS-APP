
/**
 * Utility functions for the backup system
 */
import { toast } from "sonner";
import { BACKUP_STORE, MAX_AUTO_BACKUPS, BackupMetadata } from './types';
import { getAllBackups, createBackup, deleteBackup } from './core';

// Rotate auto-backups to keep only the most recent ones
export async function rotateAutoBackups(): Promise<void> {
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

// Format bytes to human-readable size
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
