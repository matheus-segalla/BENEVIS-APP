
import React from 'react';
import { Button } from "@/components/ui/button";
import { Download, Trash2, UploadCloud, RefreshCw, Eye } from 'lucide-react';

interface BackupActionButtonsProps {
  backupId: string;
  onRestore: (id: string) => void;
  onExport: (id: string) => void;
  onCloudExport: (id: string) => void;
  onDelete: (id: string) => void;
  onView: (id: string) => void;
  isRestoring: boolean;
  isOffline: boolean;
}

const BackupActionButtons: React.FC<BackupActionButtonsProps> = ({
  backupId,
  onRestore,
  onExport,
  onCloudExport,
  onDelete,
  onView,
  isRestoring,
  isOffline
}) => {
  return (
    <div className="flex justify-end gap-2">
      <Button
        variant="outline"
        size="icon"
        onClick={() => onView(backupId)}
        title="Visualizar backup"
      >
        <Eye className="h-4 w-4" />
      </Button>
      
      <Button
        variant="outline"
        size="icon"
        onClick={() => onRestore(backupId)}
        disabled={isRestoring}
        title="Restaurar backup"
      >
        <RefreshCw className="h-4 w-4" />
      </Button>
      
      <Button
        variant="outline"
        size="icon"
        onClick={() => onExport(backupId)}
        title="Exportar backup"
      >
        <Download className="h-4 w-4" />
      </Button>
      
      {!isOffline && (
        <Button
          variant="outline"
          size="icon"
          onClick={() => onCloudExport(backupId)}
          disabled={isOffline}
          title="Enviar para nuvem"
        >
          <UploadCloud className="h-4 w-4" />
        </Button>
      )}
      
      <Button
        variant="destructive"
        size="icon"
        onClick={() => onDelete(backupId)}
        title="Excluir backup"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
};

export default BackupActionButtons;
