
import React from "react";
import CreateReceiptDialog from "./CreateReceiptDialog";
import EditReceiptDialog from "./EditReceiptDialog";
import ViewReceiptDialog from "./ViewReceiptDialog";
import DeleteReceiptDialog from "./DeleteReceiptDialog";
import type { Receipt } from "@/types/receipts";

type ReceiptsDialogsProps = {
  isDialogOpen: boolean;
  setIsDialogOpen: (open: boolean) => void;
  editingReceipt?: Receipt;
  onCloseDialog: () => void;
  isViewDialogOpen: boolean;
  setIsViewDialogOpen: (open: boolean) => void;
  viewingReceipt?: Receipt;
  isDeleteDialogOpen: boolean;
  setIsDeleteDialogOpen: (open: boolean) => void;
  onConfirmDelete: () => void;
  isProcessingAction: boolean;
  isEditReceiptDialogOpen: boolean;
  setIsEditReceiptDialogOpen: (open: boolean) => void;
  isCreateReceiptDialogOpen: boolean;
  setIsCreateReceiptDialogOpen: (open: boolean) => void;
};

const ReceiptsDialogs: React.FC<ReceiptsDialogsProps> = ({
  isDialogOpen,
  setIsDialogOpen,
  editingReceipt,
  onCloseDialog,
  isViewDialogOpen,
  setIsViewDialogOpen,
  viewingReceipt,
  isDeleteDialogOpen,
  setIsDeleteDialogOpen,
  onConfirmDelete,
  isProcessingAction,
  isEditReceiptDialogOpen,
  setIsEditReceiptDialogOpen,
  isCreateReceiptDialogOpen,
  setIsCreateReceiptDialogOpen,
}) => {
  return (
    <>
      <CreateReceiptDialog
        isOpen={isCreateReceiptDialogOpen}
        setIsOpen={setIsCreateReceiptDialogOpen}
        onSuccess={onCloseDialog}
        isProcessingAction={isProcessingAction}
      />

      <EditReceiptDialog
        isOpen={isEditReceiptDialogOpen}
        setIsOpen={setIsEditReceiptDialogOpen}
        receipt={editingReceipt}
        onSuccess={onCloseDialog}
        isProcessingAction={isProcessingAction}
      />

      <ViewReceiptDialog
        isOpen={isViewDialogOpen}
        setIsOpen={setIsViewDialogOpen}
        receipt={viewingReceipt}
      />

      <DeleteReceiptDialog
        isOpen={isDeleteDialogOpen}
        setIsOpen={setIsDeleteDialogOpen}
        onConfirm={onConfirmDelete}
        isLoading={isProcessingAction}
      />
    </>
  );
};

export default ReceiptsDialogs;
