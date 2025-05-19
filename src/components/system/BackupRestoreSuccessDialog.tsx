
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
import { CheckCircle } from 'lucide-react';

export interface BackupRestoreSuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReload: () => void;
}

const BackupRestoreSuccessDialog: React.FC<BackupRestoreSuccessDialogProps> = ({
  open,
  onOpenChange,
  onReload
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Restauração Concluída
          </DialogTitle>
          <DialogDescription>
            Os dados foram restaurados com sucesso a partir do backup.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <p className="text-sm text-muted-foreground">
            Para ver as alterações aplicadas, é necessário recarregar a aplicação.
          </p>
        </div>
        
        <DialogFooter>
          <Button onClick={onReload} autoFocus>
            Recarregar aplicação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BackupRestoreSuccessDialog;
