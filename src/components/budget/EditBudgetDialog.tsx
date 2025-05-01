import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>{budget ? "Editar Orçamento" : "Novo Orçamento"}</DialogTitle>
                </DialogHeader>
                <BudgetForm
                    budget={budget}
                    onSubmitSuccess={onSubmitSuccess}
                    isProcessingAction={isProcessingAction}
                />
            </DialogContent>
        </Dialog>
    );
};

export default EditBudgetDialog;
