
import React, { useState, useRef, useEffect } from 'react';
import { useBackupSystem } from '@/hooks/useBackupSystem';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, RefreshCw, FolderOpen } from 'lucide-react';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { toast } from 'sonner';

import BackupsList from './backup/BackupsList';
import CreateBackupDialog from './backup/CreateBackupDialog';
import RestoreBackupDialog from './backup/RestoreBackupDialog';
import ViewBackupDialog from './backup/ViewBackupDialog';
import FolderSelectionDialog from './backup/FolderSelectionDialog';
import OfflineNotice from './backup/OfflineNotice';
import { exportBackupToFolder } from '@/utils/backup/importExport';
import { isDeviceAuthorized } from '@/utils/backup/deviceAuth';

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
    cloudExportBackup,
    getBackupById,
    restoreEntitiesFromBackup
  } = useBackupSystem();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [showFolderDialog, setShowFolderDialog] = useState(false);
  const [selectedBackupId, setSelectedBackupId] = useState<string | null>(null);
  const [selectedBackup, setSelectedBackup] = useState<any>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isOffline = useOfflineStatus();
  const isAuthorized = isDeviceAuthorized();
  
  // Load selected backup when ID changes
  useEffect(() => {
    const loadSelectedBackup = async () => {
      if (selectedBackupId) {
        const backup = await getBackupById(selectedBackupId);
        setSelectedBackup(backup);
      } else {
        setSelectedBackup(null);
      }
    };
    
    loadSelectedBackup();
  }, [selectedBackupId, getBackupById]);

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
  
  // Handle restore selected entities
  const handleRestoreSelected = async (entities: string[]) => {
    if (selectedBackup && entities.length > 0) {
      const success = await restoreEntitiesFromBackup(selectedBackup, entities);
      if (success) {
        setShowViewDialog(false);
        toast.success(`${entities.length} entidades restauradas com sucesso`);
      }
    }
  };

  // Handle import backup
  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target?.files?.[0];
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
  
  // Handle backup view button click
  const handleViewClick = (id: string) => {
    setSelectedBackupId(id);
    setShowViewDialog(true);
  };
  
  // Handle folder selection
  const handleFolderSelected = ({ name }: { name: string; remember: boolean }) => {
    toast.success(`Pasta "${name}" selecionada para backups`);
  };
  
  // Handle export to folder
  const handleExportToFolder = async (id: string) => {
    const backup = await getBackupById(id);
    if (backup) {
      await exportBackupToFolder(backup);
    }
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
            onClick={() => setShowFolderDialog(true)}
            disabled={isLoading}
          >
            <FolderOpen className="mr-2 h-4 w-4" />
            Pasta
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

      {!isAuthorized && (
        <div className="bg-yellow-50 p-3 rounded-md border border-yellow-200 mb-4">
          <h3 className="font-medium flex items-center text-yellow-800">
            <AlertTriangle className="mr-2 h-5 w-5" />
            Dispositivo não autorizado
          </h3>
          <p className="text-sm text-yellow-700">
            Este dispositivo não está autorizado para operações de backup automático.
            Apenas o dispositivo principal pode realizar backups automáticos.
          </p>
        </div>
      )}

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
            onViewBackup={handleViewClick}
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
      
      <ViewBackupDialog
        open={showViewDialog}
        onOpenChange={setShowViewDialog}
        backup={selectedBackup}
        onRestoreSelected={handleRestoreSelected}
      />
      
      <FolderSelectionDialog
        open={showFolderDialog}
        onOpenChange={setShowFolderDialog}
        onFolderSelected={handleFolderSelected}
      />
    </div>
  );
};

// Add missing import
const { AlertTriangle } = await import('lucide-react');

export default BackupManager;
