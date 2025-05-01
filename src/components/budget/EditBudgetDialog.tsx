
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import BudgetForm from "./BudgetForm";
import type { Budget } from "@/types/budget";

interface EditBudgetDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  budget?: Budget;
  onSubmitSuccess: () => void;
  isProcessingAction?: boolean;
}

const EditBudgetDialog: React.FC<EditBudgetDialogProps> = ({
  isOpen,
  onOpenChange,
  budget,
  onSubmitSuccess,
  isProcessingAction,
}) => {
  const [isFormDirty, setIsFormDirty] = useState(false);

  const handleOpenChange = (open: boolean) => {
    if (!open && isFormDirty) {
      if (window.confirm("Descartar alterações não salvas?")) {
        onOpenChange(open);
      }
    } else {
      onOpenChange(open);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>
            {budget ? "Editar Orçamento" : "Novo Orçamento"}
          </DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-auto">
          <BudgetForm
            budget={budget}
            onSubmitSuccess={onSubmitSuccess}
            setFormDirty={setIsFormDirty}
            isProcessingAction={isProcessingAction}
            hideSubmitButtons={true} // Hide buttons in form content
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditBudgetDialog;
