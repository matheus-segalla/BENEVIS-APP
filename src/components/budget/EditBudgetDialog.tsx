
import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import BudgetForm from "./BudgetForm";
import type { Budget } from "@/types/budget";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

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
  const isMobile = window.innerWidth < 768;

  if (isMobile) {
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
          />
        </DialogContent>
      </Dialog>
    );
  }

  // Use Sheet for desktop view to match the order dialog style
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full max-w-4xl p-0 border-l">
        <div className="flex flex-col h-full overflow-hidden">
          <div className="flex items-center justify-between border-b p-4">
            <h2 className="text-lg font-semibold">
              {budget ? "Editar Orçamento" : "Novo Orçamento"}
            </h2>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Fechar</span>
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <BudgetForm
              budget={budget}
              onSubmitSuccess={onSubmitSuccess}
              isProcessingAction={isProcessingAction}
            />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default EditBudgetDialog;
