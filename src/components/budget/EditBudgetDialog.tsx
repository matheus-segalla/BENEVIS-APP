
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Budget } from "@/types/budget";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import BudgetDialogHeader from "./dialog/BudgetDialogHeader";
import BudgetDialogContent from "./dialog/BudgetDialogContent";
import BudgetDialogFooter from "./dialog/BudgetDialogFooter";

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
  const isMobile = useIsMobile();
  
  // For the confirmation dialog
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);

  // Reset form dirty state when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      setFormDirty(false);
      setPendingClose(false);
    }
  }, [isOpen]);

  // Effect to handle dialog closing after confirmation
  useEffect(() => {
    if (pendingClose && !showConfirmDialog) {
      onOpenChange(false);
      setPendingClose(false);
    }
  }, [pendingClose, showConfirmDialog, onOpenChange]);

  const handleOpenChange = (open: boolean) => {
    // If attempting to close and form is dirty, show confirmation
    if (!open && formDirty) {
      setShowConfirmDialog(true);
      return;
    }
    // Otherwise proceed with normal close
    onOpenChange(open);
  };

  const handleConfirmClose = () => {
    setShowConfirmDialog(false);
    setPendingClose(true);
  };

  const handleCancelClose = () => {
    setShowConfirmDialog(false);
  };

  const title = budget ? "Editar Orçamento" : "Novo Orçamento";

  // Common content for both mobile and desktop
  const dialogContent = (
    <>
      <BudgetDialogHeader 
        title={title}
        isManualClient={isManualClient}
        setIsManualClient={setIsManualClient}
        onClose={() => handleOpenChange(false)}
        showClientSwitch={!budget} // Only show the switch for new budgets
      />
      
      <BudgetDialogContent
        budget={budget}
        onSubmitSuccess={onSubmitSuccess}
        setFormDirty={setFormDirty}
        isProcessingAction={isProcessingAction}
        isManualClient={isManualClient}
        setIsManualClient={setIsManualClient}
        onTotalChange={setTotal}
      />
      
      <BudgetDialogFooter 
        total={total}
        budget={budget}
        isProcessingAction={isProcessingAction}
      />
    </>
  );

  return (
    <>
      {isMobile ? (
        <Sheet open={isOpen} onOpenChange={handleOpenChange} className="bg-gradient-to-br from-budget-50 to-white">
          <SheetContent className="w-full p-0 overflow-hidden flex flex-col">
            {dialogContent}
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
          <DialogContent
            className="max-w-5xl max-h-[90vh] overflow-hidden p-0 flex flex-col border-budget-200"
          >
            {dialogContent}
          </DialogContent>
        </Dialog>
      )}

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent className="border-2 border-budget-100">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-budget-700">Alterações não salvas</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600">
              Você tem alterações não salvas. Deseja realmente sair?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelClose} className="border-2 hover:bg-gray-100">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmClose} className="bg-budget-600 hover:bg-budget-700">Sair sem salvar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default EditBudgetDialog;
