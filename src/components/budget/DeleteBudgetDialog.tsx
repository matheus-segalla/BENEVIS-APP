import React, { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { useData } from "@/context/DataContext";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Budget, BudgetItem } from "@/types/budget";
import BudgetsTable from "@/components/budget/BudgetsTable";
import SearchBar from "@/components/orders/SearchBar";
import ViewBudgetDialog from "@/components/budget/ViewBudgetDialog";
import EditBudgetDialog from "@/components/budget/EditBudgetDialog";

// ✅ Corrigido: importação correta para o DeleteDialog
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface DeleteBudgetDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirmDelete: () => void;
}

const DeleteBudgetDialog: React.FC<DeleteBudgetDialogProps> = ({ isOpen, onOpenChange, onConfirmDelete }) => {
    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Confirmar exclusão</DialogTitle>
                </DialogHeader>
                <p>Tem certeza que deseja excluir este orçamento?</p>
                <div className="flex justify-end gap-2 mt-4">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancelar
                    </Button>
                    <Button variant="destructive" onClick={onConfirmDelete}>
                        Excluir
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default DeleteBudgetDialog;
