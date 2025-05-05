
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import BudgetForm from "./BudgetForm";
import type { Budget } from "@/types/budget";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import BudgetActionButtons from "./BudgetActionButtons";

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
  const [total, setTotal] = useState(budget?.total || 0);
  const [formDirty, setFormDirty] = useState(false);

  // Reset form dirty state when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      setFormDirty(false);
    }
  }, [isOpen]);

  const handleOpenChange = (open: boolean) => {
    // Prevent closing if form is dirty (handle this in a more sophisticated way in production)
    if (!open && formDirty) {
      const confirm = window.confirm(
        "Você tem alterações não salvas. Deseja realmente sair?"
      );
      if (!confirm) return;
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
        <DialogHeader className="p-6 flex-shrink-0">
          <div className="flex items-center gap-4">
            <DialogTitle>
              {budget ? "Editar Orçamento" : "Novo Orçamento"}
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Switch 
                id="manual-client" 
                checked={isManualClient} 
                onCheckedChange={setIsManualClient} 
              />
              <Label htmlFor="manual-client" className="text-sm font-normal">Cliente manual</Label>
            </div>
          </div>
        </DialogHeader>
        <div className="flex-1 overflow-auto px-6 pb-6">
          <BudgetForm
            budget={budget}
            onSubmitSuccess={onSubmitSuccess} 
            isProcessingAction={isProcessingAction}
            isManualClient={isManualClient}
            setIsManualClient={setIsManualClient}
            hideSubmitButtons={true}
            onTotalChange={setTotal}
            setFormDirty={setFormDirty}
          />
        </div>
        <div className="border-t p-6 bg-background flex-shrink-0">
          <div className="flex justify-between items-center">
            <div className="text-lg font-semibold">
              Total: R$ {total.toFixed(2)}
            </div>
            <BudgetActionButtons 
              isSubmitting={isProcessingAction} 
              isEditing={!!budget} 
              budget={budget}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditBudgetDialog;
