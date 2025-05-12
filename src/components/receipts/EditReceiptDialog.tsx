
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ReceiptForm from "./ReceiptForm";
import type { Receipt } from "@/types/receipts";

type EditReceiptDialogProps = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  receipt?: Receipt;
  onSuccess?: () => void;
  isProcessingAction?: boolean;
};

const EditReceiptDialog: React.FC<EditReceiptDialogProps> = ({
  isOpen,
  setIsOpen,
  receipt,
  onSuccess,
  isProcessingAction = false,
}) => {
  const [formDirty, setFormDirty] = useState(false);

  const handleCloseConfirm = () => {
    if (!formDirty || window.confirm("Tem certeza que deseja fechar? Alterações não salvas serão perdidas.")) {
      setIsOpen(false);
      setFormDirty(false);
    }
  };

  const handleSuccess = () => {
    setIsOpen(false);
    setFormDirty(false);
    if (onSuccess) onSuccess();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleCloseConfirm}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Recibo</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <ReceiptForm
            receipt={receipt}
            onSubmitSuccess={handleSuccess}
            setFormDirty={setFormDirty}
            isProcessingAction={isProcessingAction}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditReceiptDialog;
