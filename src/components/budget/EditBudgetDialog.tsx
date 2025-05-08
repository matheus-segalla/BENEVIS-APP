
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
import BudgetForm from "./BudgetForm";
import type { Budget } from "@/types/budget";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import BudgetActionButtons from "./BudgetActionButtons";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";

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
  
  // Client switch component extracted for reuse
  const clientSwitchComponent = (
    <div className="flex items-center gap-2">
      <Label htmlFor={isMobile ? "manual-mobile" : "manual-desktop"} className="text-sm whitespace-nowrap">
        Cliente manual?
      </Label>
      <Switch 
        id={isMobile ? "manual-mobile" : "manual-desktop"} 
        checked={isManualClient} 
        onCheckedChange={setIsManualClient} 
      />
    </div>
  );
  
  const budgetFormComponent = (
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
  );

  return (
    <>
      {isMobile ? (
        <Sheet open={isOpen} onOpenChange={handleOpenChange}>
          <SheetContent className="w-full p-0 overflow-hidden flex flex-col">
            <div className="p-6 flex-shrink-0">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <h3 className="text-xl font-semibold">{title}</h3>
                  {clientSwitchComponent}
                </div>
              </div>
            </div>
            <div className="flex-1 overflow-auto px-6 pb-6">
              {budgetFormComponent}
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
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
            <DialogHeader className="p-6 flex-shrink-0">
              <div className="flex items-center">
                <DialogTitle className="mr-4">{title}</DialogTitle>
                {clientSwitchComponent}
              </div>
            </DialogHeader>
            <div className="flex-1 overflow-auto px-6 pb-6">
              {budgetFormComponent}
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
      )}

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Alterações não salvas</AlertDialogTitle>
            <AlertDialogDescription>
              Você tem alterações não salvas. Deseja realmente sair?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelClose}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmClose}>Sair sem salvar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default EditBudgetDialog;
