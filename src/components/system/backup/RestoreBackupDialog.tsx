
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from 'lucide-react';
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface RestoreBackupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRestoreBackup: () => Promise<void>;
  isRestoring: boolean;
}

const RestoreBackupDialog: React.FC<RestoreBackupDialogProps> = ({
  open,
  onOpenChange,
  onRestoreBackup,
  isRestoring
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Restaurar Backup</DialogTitle>
          <DialogDescription>
            Esta ação substituirá os dados atuais pelos dados do backup. Esta operação não pode ser desfeita.
          </DialogDescription>
        </DialogHeader>
        
        <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200 flex items-start">
          <AlertTriangle className="text-yellow-600 mt-0.5 mr-2 h-5 w-5 flex-shrink-0" />
          <p className="text-yellow-800 text-sm">
            Ao restaurar um backup, todos os dados atuais serão substituídos. Recomendamos criar um backup dos dados atuais antes de prosseguir.
          </p>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button 
            variant="destructive" 
            onClick={onRestoreBackup}
            disabled={isRestoring}
          >
            {isRestoring && <LoadingSpinner className="mr-2" />}
            Confirmar Restauração
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RestoreBackupDialog;
