
/**
 * Cloud operations for the backup system
 */
import { supabase } from "@/integrations/supabase/client";
import { getBackup } from './core';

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
