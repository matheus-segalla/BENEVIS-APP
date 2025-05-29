
import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, Wallet } from "lucide-react";
import CreateAccountForm from "./create/CreateAccountForm";
import ThemedDialog from "@/components/ui/themed-dialog";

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
    <ThemedDialog
      open={open}
      onOpenChange={onClose}
      theme="accounts"
      title="Criar Nova Conta"
      description="Selecione um cliente para criar uma nova conta."
      icon={Wallet}
      className="max-w-2xl h-[85vh] overflow-hidden flex flex-col"
    >
      <div className="flex-1 overflow-hidden">
        <CreateAccountForm onSuccess={onSuccess} onClose={onClose} />
      </div>
    </ThemedDialog>
  );
};

export default CreateAccountDialog;
