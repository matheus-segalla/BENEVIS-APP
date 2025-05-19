
/**
 * Main backup system entry point
 * Re-exports all functionality from the various modules
 */

// Re-export from backup module
export { initBackupSystem, createBackup, getAllBackups } from '../backup';

// Re-export utility functions
export { formatBytes } from './utils';

// Re-export backup types
export type { BackupMetadata, Backup } from './types';

// Re-export device identification utility
export { getDeviceId, isDeviceAuthorized, authorizeDevice } from './deviceAuth';

// Re-export import/export functionality
export { exportBackupToFile, importBackupFromFile, previewBackupFromFile } from './importExport';
