
import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import BudgetForm from "./BudgetForm";
import type { Budget } from "@/types/budget";

type EditBudgetDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  budget?: Budget;
  onSubmitSuccess: () => void;
  isProcessingAction: boolean;
  isManualClient?: boolean;
};

const EditBudgetDialog = ({ 
  isOpen, 
  onOpenChange, 
  budget, 
  onSubmitSuccess,
  isProcessingAction,
  isManualClient
}: EditBudgetDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-4">
        <DialogHeader className="pb-2">
          <DialogTitle>
            {budget ? "Editar Orçamento" : "Novo Orçamento"}
          </DialogTitle>
        </DialogHeader>
        <BudgetForm
          budget={budget}
          onSubmitSuccess={onSubmitSuccess} 
          isProcessingAction={isProcessingAction}
          isManualClient={isManualClient}
        />
      </DialogContent>
    </Dialog>
  );
};

export default EditBudgetDialog;
