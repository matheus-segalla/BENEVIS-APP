
import React from 'react';
import { format } from 'date-fns';
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import BackupTypeDisplay from './BackupTypeDisplay';
import BackupActionButtons from './BackupActionButtons';
import { formatBytes } from '@/utils/backup/utils';

// Define BackupMetadata type locally since it's no longer exported
interface BackupMetadata {
  id: string;
  name: string;
  createdAt: string;
  type: string;
  size: number;
}

interface BackupsListProps {
  backups: BackupMetadata[];
  isLoading: boolean;
  isRestoring: boolean;
  isOffline: boolean;
  onRestoreBackup: (id: string) => void;
  onExportBackup: (id: string) => void;
  onCloudExportBackup: (id: string) => void;
  onDeleteBackup: (id: string) => void;
  onViewBackup: (id: string) => void;
  onCreateBackupClick: () => void;
}

const BackupsList: React.FC<BackupsListProps> = ({
  backups,
  isLoading,
  isRestoring,
  isOffline,
  onRestoreBackup,
  onExportBackup,
  onCloudExportBackup,
  onDeleteBackup,
  onViewBackup,
  onCreateBackupClick
}) => {
  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner size={32} />
      </div>
    );
  }
  
  if (backups.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Nenhum backup encontrado</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={onCreateBackupClick}
        >
          Criar primeiro backup
        </Button>
      </div>
    );
  }
  
  return (
    <div className="border rounded-md">
      <Table>
        <TableCaption>Lista de backups disponíveis</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Data</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Tamanho</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {backups.map((backup) => (
            <TableRow key={backup.id}>
              <TableCell className="font-medium">{backup.name}</TableCell>
              <TableCell>{format(new Date(backup.createdAt), 'dd/MM/yyyy HH:mm')}</TableCell>
              <TableCell>
                <BackupTypeDisplay 
                  type={backup.type === 'auto' ? 'auto' : 'manual'} 
                />
              </TableCell>
              <TableCell>{formatBytes(backup.size)}</TableCell>
              <TableCell className="text-right">
                <BackupActionButtons 
                  backupId={backup.id}
                  onRestore={onRestoreBackup}
                  onExport={onExportBackup}
                  onCloudExport={onCloudExportBackup}
                  onDelete={onDeleteBackup}
                  onView={onViewBackup}
                  isRestoring={isRestoring}
                  isOffline={isOffline}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default BackupsList;
