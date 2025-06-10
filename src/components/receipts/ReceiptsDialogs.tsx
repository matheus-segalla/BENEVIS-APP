
import React from "react";
import CreateReceiptDialog from "./dialogs/CreateReceiptDialog";
import EditReceiptDialog from "./dialogs/EditReceiptDialog";
import ViewReceiptDialog from "./dialogs/ViewReceiptDialog";
import DeleteReceiptDialog from "./dialogs/DeleteReceiptDialog";
import type { Receipt } from "@/types/receipts";

interface ReceiptsDialogsProps {
  selectedReceipt: Receipt | null;
  isViewDialogOpen: boolean;
  setIsViewDialogOpen?: (isOpen: boolean) => void;
  isDeleteDialogOpen: boolean;
  setIsDeleteDialogOpen?: (isOpen: boolean) => void;
  onConfirmDelete: () => Promise<void>;
  isProcessingAction: boolean;
  isEditReceiptDialogOpen?: boolean;
  setIsEditReceiptDialogOpen?: (isOpen: boolean) => void;
  isCreateReceiptDialogOpen?: boolean;
  setIsCreateReceiptDialogOpen?: (isOpen: boolean) => void;
  // Specific close handlers for each dialog type
  handleCloseCreateDialog?: () => void;
  handleCloseViewDialog?: () => void;
  handleCloseEditDialog?: () => void;
  handleCloseDeleteDialog?: () => void;
  // Deprecated props for compatibility
  isDialogOpen?: boolean;
  setIsDialogOpen?: (isOpen: boolean) => void;
  onSubmitSuccess?: () => void;
}

const ReceiptsDialogs: React.FC<ReceiptsDialogsProps> = ({
  selectedReceipt,
  isViewDialogOpen,
  isDeleteDialogOpen,
  onConfirmDelete,
  isProcessingAction,
  isEditReceiptDialogOpen,
  isCreateReceiptDialogOpen,
  // Use specific handlers when available, fallback to generic ones
  handleCloseCreateDialog,
  handleCloseViewDialog,
  handleCloseEditDialog,
  handleCloseDeleteDialog,
  setIsCreateReceiptDialogOpen,
  setIsEditReceiptDialogOpen,
  setIsViewDialogOpen,
  setIsDeleteDialogOpen
}) => {
  console.log("=== RECEIPTS DIALOGS - RENDER ===", {
    isCreateReceiptDialogOpen,
    isEditReceiptDialogOpen,
    isViewDialogOpen,
    isDeleteDialogOpen,
    selectedReceiptId: selectedReceipt?.id
  });

  return (
    <>
      <CreateReceiptDialog
        isOpen={!!isCreateReceiptDialogOpen}
        onClose={() => {
          console.log("=== RECEIPTS DIALOGS - CREATE DIALOG CLOSE ===");
          if (handleCloseCreateDialog) {
            handleCloseCreateDialog();
          } else if (setIsCreateReceiptDialogOpen) {
            setIsCreateReceiptDialogOpen(false);
          }
        }}
      />

      {selectedReceipt && (
        <>
          <EditReceiptDialog
            isOpen={!!isEditReceiptDialogOpen}
            onClose={() => {
              console.log("=== RECEIPTS DIALOGS - EDIT DIALOG CLOSE ===");
              if (handleCloseEditDialog) {
                handleCloseEditDialog();
              } else if (setIsEditReceiptDialogOpen) {
                setIsEditReceiptDialogOpen(false);
              }
            }}
            receipt={selectedReceipt}
          />

          <ViewReceiptDialog
            isOpen={isViewDialogOpen}
            onClose={() => {
              console.log("=== RECEIPTS DIALOGS - VIEW DIALOG CLOSE ===");
              if (handleCloseViewDialog) {
                handleCloseViewDialog();
              } else if (setIsViewDialogOpen) {
                setIsViewDialogOpen(false);
              }
            }}
            receipt={selectedReceipt}
          />

          <DeleteReceiptDialog
            isOpen={isDeleteDialogOpen}
            onClose={() => {
              console.log("=== RECEIPTS DIALOGS - DELETE DIALOG CLOSE ===");
              if (handleCloseDeleteDialog) {
                handleCloseDeleteDialog();
              } else if (setIsDeleteDialogOpen) {
                setIsDeleteDialogOpen(false);
              }
            }}
            onDelete={onConfirmDelete}
            receipt={selectedReceipt}
          />
        </>
      )}
    </>
  );
};

export default ReceiptsDialogs;
