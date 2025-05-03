
import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import BudgetForm from "./BudgetForm";
import type { Budget } from "@/types/budget";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

type EditBudgetDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  budget?: Budget;
  onSubmitSuccess: () => void;
  isProcessingAction: boolean;
};

const EditBudgetDialog = ({ 
  isOpen, 
  onOpenChange, 
  budget, 
  onSubmitSuccess,
  isProcessingAction
}: EditBudgetDialogProps) => {
  // Initialize manual client state here
  const [isManualClient, setIsManualClient] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-4">
        <DialogHeader className="pb-2">
          <div className="flex items-center justify-between">
            <DialogTitle>
              {budget ? "Editar Orçamento" : "Novo Orçamento"}
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Label htmlFor="manual-client" className="text-sm font-normal">Cliente manual?</Label>
              <Switch 
                id="manual-client" 
                checked={isManualClient} 
                onCheckedChange={setIsManualClient} 
              />
            </div>
          </div>
        </DialogHeader>
        <BudgetForm
          budget={budget}
          onSubmitSuccess={onSubmitSuccess} 
          isProcessingAction={isProcessingAction}
          isManualClient={isManualClient}
          setIsManualClient={setIsManualClient}
        />
      </DialogContent>
    </Dialog>
  );
};

export default EditBudgetDialog;
