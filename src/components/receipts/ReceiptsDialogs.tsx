
import React from "react";
import CreateReceiptDialog from "./dialogs/CreateReceiptDialog";
import EditReceiptDialog from "./dialogs/EditReceiptDialog";
import ViewReceiptDialog from "./dialogs/ViewReceiptDialog";
import DeleteReceiptDialog from "./dialogs/DeleteReceiptDialog";
import type { Receipt } from "@/types/receipts";

interface ReceiptsDialogsProps {
  isDialogOpen: boolean;
  setIsDialogOpen: (isOpen: boolean) => void;
  selectedReceipt: Receipt | null;
  isViewDialogOpen: boolean;
  setIsViewDialogOpen: (isOpen: boolean) => void;
  isDeleteDialogOpen: boolean;
  setIsDeleteDialogOpen: (isOpen: boolean) => void;
  onConfirmDelete: () => Promise<void>;
  onSubmitSuccess: () => void;
  isProcessingAction: boolean;
  isEditReceiptDialogOpen?: boolean;
  setIsEditReceiptDialogOpen?: (isOpen: boolean) => void;
  isCreateReceiptDialogOpen?: boolean;
  setIsCreateReceiptDialogOpen?: (isOpen: boolean) => void;
}

const ReceiptsDialogs: React.FC<ReceiptsDialogsProps> = ({
  selectedReceipt,
  isViewDialogOpen,
  setIsViewDialogOpen,
  isDeleteDialogOpen,
  setIsDeleteDialogOpen,
  onConfirmDelete,
  isProcessingAction,
  isEditReceiptDialogOpen,
  setIsEditReceiptDialogOpen,
  isCreateReceiptDialogOpen,
  setIsCreateReceiptDialogOpen
}) => {
  console.log("ReceiptsDialogs - Render with states:", {
    isCreateReceiptDialogOpen,
    isEditReceiptDialogOpen,
    isViewDialogOpen,
    isDeleteDialogOpen,
    selectedReceiptId: selectedReceipt?.id
  });

  // Simplified dialog control - no complex logic that can cause loops
  return (
    <>
      <CreateReceiptDialog
        isOpen={!!isCreateReceiptDialogOpen}
        onClose={() => {
          console.log("CreateReceiptDialog - onClose called");
          if (setIsCreateReceiptDialogOpen) {
            setIsCreateReceiptDialogOpen(false);
          }
        }}
      />

      {selectedReceipt && (
        <>
          <EditReceiptDialog
            isOpen={!!isEditReceiptDialogOpen}
            onClose={() => {
              console.log("EditReceiptDialog - onClose called");
              if (setIsEditReceiptDialogOpen) {
                setIsEditReceiptDialogOpen(false);
              }
            }}
            receipt={selectedReceipt}
          />

          <ViewReceiptDialog
            isOpen={isViewDialogOpen}
            onClose={() => {
              console.log("ViewReceiptDialog - onClose called");
              setIsViewDialogOpen(false);
            }}
            receipt={selectedReceipt}
          />

          <DeleteReceiptDialog
            isOpen={isDeleteDialogOpen}
            onClose={() => {
              console.log("DeleteReceiptDialog - onClose called");
              setIsDeleteDialogOpen(false);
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
