
/**
 * Types and constants for the backup system
 */

// Define types for our backup system
export type BackupMetadata = {
  id: string;
  createdAt: string;
  name: string;
  type: 'auto' | 'manual';
  entities: string[];
  size: number;
  version: string;
  // Add optional fields for import/export tracking
  exportedBy?: string;
  exportedAt?: string;
  importedBy?: string;
  importedAt?: string;
};

export type Backup = {
  metadata: BackupMetadata;
  data: Record<string, any[]>;
};

// Backup storage configuration
export const BACKUP_STORE = 'backups';
export const MAX_AUTO_BACKUPS = 7; // Keep last 7 daily backups

// List of entities that can be backed up
export const DEFAULT_ENTITIES = ['orders', 'customers', 'products', 'accounts', 'syncQueue'];
