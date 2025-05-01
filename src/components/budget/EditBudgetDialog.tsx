
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import BudgetForm from "@/components/budget/BudgetForm";
import BudgetActionButtons from "@/components/budget/BudgetActionButtons";
import type { Budget } from "@/types/budget";

interface EditBudgetDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    budget?: Budget;
    onSubmitSuccess: () => void;
    isProcessingAction: boolean;
}

const EditBudgetDialog: React.FC<EditBudgetDialogProps> = ({
    isOpen,
    onOpenChange,
    budget,
    onSubmitSuccess,
    isProcessingAction,
}) => {
    const [isDirty, setIsDirty] = useState(false);
    const [showLeaveConfirmDialog, setShowLeaveConfirmDialog] = useState(false);

    const handleDialogClose = (open: boolean) => {
        if (!open && isDirty) {
            setShowLeaveConfirmDialog(true);
        } else {
            onOpenChange(open);
        }
    };

    const handleConfirmLeave = () => {
        setIsDirty(false);
        setShowLeaveConfirmDialog(false);
        onOpenChange(false);
    };

    const handleCancelLeave = () => {
        setShowLeaveConfirmDialog(false);
    };

    useEffect(() => {
        if (!isOpen) {
            setIsDirty(false); // Resetar quando fecha
        }
    }, [isOpen]);

    return (
        <>
            <Dialog open={isOpen} onOpenChange={handleDialogClose}>
                <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle>
                            {budget ? "Editar Orçamento" : "Novo Orçamento"}
                        </DialogTitle>
                    </DialogHeader>
                    <div className="flex-1 overflow-y-auto pr-2">
                        <BudgetForm
                            budget={budget}
                            onSubmitSuccess={onSubmitSuccess}
                            setFormDirty={setIsDirty}
                            isProcessingAction={isProcessingAction}
                            hideSubmitButtons={true}
                        />
                    </div>
                    <DialogFooter className="sticky bottom-0 pt-4 bg-background border-t mt-4">
                        <BudgetActionButtons
                            isSubmitting={isProcessingAction}
                            isEditing={!!budget?.id}
                        />
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Modal para confirmar saída */}
            <AlertDialog open={showLeaveConfirmDialog} onOpenChange={setShowLeaveConfirmDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Alterações não salvas</AlertDialogTitle>
                        <AlertDialogDescription>
                            Você tem alterações não salvas. Deseja realmente sair?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={handleCancelLeave}>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirmLeave}>Sair sem salvar</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
};

export default EditBudgetDialog;
