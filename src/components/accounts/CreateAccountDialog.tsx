
import React, { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col [&>button]:hidden">
        <DialogHeader>
          <DialogTitle>Criar Nova Conta</DialogTitle>
          <DialogDescription>
            Selecione um cliente para criar uma nova conta.
          </DialogDescription>
        </DialogHeader>

        <CreateAccountForm onSuccess={onSuccess} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
};

export default CreateAccountDialog;
