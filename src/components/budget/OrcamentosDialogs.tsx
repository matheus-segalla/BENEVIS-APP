
import React from "react";
import EditBudgetDialog from "./EditBudgetDialog";
import ViewBudgetDialog from "./ViewBudgetDialog";
import DeleteBudgetDialog from "./DeleteBudgetDialog";
import type { Budget } from "@/types/budget";

interface OrcamentosDialogsProps {
  isDialogOpen: boolean;
  setIsDialogOpen: (isOpen: boolean) => void;
  editingBudget: Budget | null;
  isViewDialogOpen: boolean;
  setIsViewDialogOpen: (isOpen: boolean) => void;
  viewingBudget: Budget | null;
  isDeleteDialogOpen: boolean;
  setIsDeleteDialogOpen: (isOpen: boolean) => void;
  onConfirmDelete: () => void;
  onSubmitSuccess: () => void;
  isProcessingAction: boolean;
  isEditBudgetDialogOpen?: boolean;
  setIsEditBudgetDialogOpen?: (isOpen: boolean) => void;
}

const OrcamentosDialogs: React.FC<OrcamentosDialogsProps> = ({
  isDialogOpen,
  setIsDialogOpen,
  editingBudget,
  isViewDialogOpen,
  setIsViewDialogOpen,
  viewingBudget,
  isDeleteDialogOpen,
  setIsDeleteDialogOpen,
  onConfirmDelete,
  onSubmitSuccess,
  isProcessingAction,
  isEditBudgetDialogOpen,
  setIsEditBudgetDialogOpen
}) => {
  // Determina se o diálogo de edição deve estar aberto
  const isEditOpen = isEditBudgetDialogOpen || (isDialogOpen && !!editingBudget);
  
  // Função para controlar o fechamento do diálogo de edição
  const handleEditDialogChange = (open: boolean) => {
    if (setIsEditBudgetDialogOpen) {
      setIsEditBudgetDialogOpen(open);
    }
    if (!open) {
      setIsDialogOpen(false);
    }
  };

  return (
    <>
      <EditBudgetDialog
        isOpen={isEditOpen}
        onOpenChange={handleEditDialogChange}
        budget={editingBudget || undefined}
        onSubmitSuccess={onSubmitSuccess}
        isProcessingAction={isProcessingAction}
      />

      <ViewBudgetDialog
        isOpen={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        budget={viewingBudget || undefined}
      />

      <DeleteBudgetDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirmDelete={onConfirmDelete}
      />
    </>
  );
};

export default OrcamentosDialogs;
