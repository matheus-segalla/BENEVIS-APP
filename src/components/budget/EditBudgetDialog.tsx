
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import BudgetForm from "@/components/budget/BudgetForm";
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
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {budget ? "Editar Orçamento" : "Novo Orçamento"}
                        </DialogTitle>
                    </DialogHeader>
                    <BudgetForm
                        budget={budget}
                        onSubmitSuccess={onSubmitSuccess}
                        setFormDirty={setIsDirty}
                        isProcessingAction={isProcessingAction}
                    />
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
