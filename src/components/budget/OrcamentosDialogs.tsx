
import React from "react";
import EditBudgetDialog from "./EditBudgetDialog";
import ViewBudgetDialog from "./ViewBudgetDialog";
import DeleteBudgetDialog from "./DeleteBudgetDialog";
import type { Budget } from "@/types/budget";

interface OrcamentosDialogsProps {
  isDialogOpen: boolean;
  setIsDialogOpen: (isOpen: boolean) => void;
  editingBudget: Budget | undefined;
  isViewDialogOpen: boolean;
  setIsViewDialogOpen: (isOpen: boolean) => void;
  viewingBudget: Budget | undefined;
  isDeleteDialogOpen: boolean;
  setIsDeleteDialogOpen: (isOpen: boolean) => void;
  onConfirmDelete: () => void;
  onSubmitSuccess: () => void;
  isProcessingAction: boolean;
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
  isProcessingAction
}) => {
  return (
    <>
      <EditBudgetDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        budget={editingBudget}
        onSubmitSuccess={onSubmitSuccess}
        isProcessingAction={isProcessingAction}
      />

      <ViewBudgetDialog
        isOpen={isViewDialogOpen}
        onOpenChange={setIsViewDialogOpen}
        budget={viewingBudget}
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
