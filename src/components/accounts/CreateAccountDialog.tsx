
import React, { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import CreateAccountForm from "./create/CreateAccountForm";

type CreateAccountDialogProps = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

const CreateAccountDialog: React.FC<CreateAccountDialogProps> = ({ 
  open, 
  onClose, 
  onSuccess 
}) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl h-[85vh] overflow-hidden flex flex-col [&>button]:hidden">
        <DialogHeader className="relative flex-shrink-0">
          <DialogTitle>Criar Nova Conta</DialogTitle>
          <DialogDescription>
            Selecione um cliente para criar uma nova conta.
          </DialogDescription>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-0 top-0 h-6 w-6 opacity-70 hover:opacity-100"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Fechar</span>
          </Button>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <CreateAccountForm onSuccess={onSuccess} onClose={onClose} />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateAccountDialog;
