
import React, { useState, useRef } from 'react';
import { useBackupSystem } from '@/hooks/useBackupSystem';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, RefreshCw } from 'lucide-react';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';

import BackupsList from './backup/BackupsList';
import CreateBackupDialog from './backup/CreateBackupDialog';
import RestoreBackupDialog from './backup/RestoreBackupDialog';
import OfflineNotice from './backup/OfflineNotice';

export interface BackupManagerProps {
  onClose?: () => void;
}

const BackupManager: React.FC<BackupManagerProps> = ({ onClose }) => {
  const {
    backups,
    isLoading,
    isRestoring,
    isCreating,
    loadBackups,
    createBackup,
    deleteBackup,
    exportBackup,
    importBackup,
    restoreBackup,
    cloudExportBackup
  } = useBackupSystem();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);
  const [selectedBackupId, setSelectedBackupId] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { isOffline } = useOfflineStatus();

  // Handle create backup
  const handleCreateBackup = async (name: string, entities: string[]) => {
    await createBackup(name || undefined, entities.length === 4 ? undefined : entities);
    setShowCreateDialog(false);
  };

  // Handle restore backup
  const handleRestoreBackup = async () => {
    if (selectedBackupId) {
      const success = await restoreBackup(selectedBackupId);
      if (success) {
        setShowRestoreDialog(false);
      }
    }
  };

  // Handle import backup
  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      importBackup(file);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };
  
  // Handle backup restore button click
  const handleRestoreClick = (id: string) => {
    setSelectedBackupId(id);
    setShowRestoreDialog(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Sistema de Backup</h2>
          <p className="text-muted-foreground">Gerencie backups e restauração de dados</p>
        </div>
        
        <div className="flex gap-2">
          <Button
            onClick={() => setShowCreateDialog(true)}
            disabled={isCreating || isRestoring}
          >
            Criar Backup
          </Button>
          
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading || isRestoring}
          >
            <Upload className="mr-2 h-4 w-4" />
            Importar
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImportFile}
              accept=".json"
              className="hidden"
            />
          </Button>
          
          <Button 
            variant="outline"
            onClick={() => loadBackups()}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {isOffline && <OfflineNotice />}

      <Card>
        <CardHeader>
          <CardTitle>Backups Disponíveis</CardTitle>
          <CardDescription>
            Total de {backups.length} backup{backups.length !== 1 ? 's' : ''} armazenado{backups.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BackupsList 
            backups={backups}
            isLoading={isLoading}
            isRestoring={isRestoring}
            isOffline={isOffline}
            onRestoreBackup={handleRestoreClick}
            onExportBackup={exportBackup}
            onCloudExportBackup={cloudExportBackup}
            onDeleteBackup={deleteBackup}
            onCreateBackupClick={() => setShowCreateDialog(true)}
          />
        </CardContent>
      </Card>

      {/* Dialogs */}
      <CreateBackupDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onCreateBackup={handleCreateBackup}
        isCreating={isCreating}
      />

      <RestoreBackupDialog
        open={showRestoreDialog}
        onOpenChange={setShowRestoreDialog}
        onRestoreBackup={handleRestoreBackup}
        isRestoring={isRestoring}
      />
    </div>
  );
};

export default BackupManager;
