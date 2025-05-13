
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
  isDialogOpen,
  setIsDialogOpen,
  selectedReceipt,
  isViewDialogOpen,
  setIsViewDialogOpen,
  isDeleteDialogOpen,
  setIsDeleteDialogOpen,
  onConfirmDelete,
  onSubmitSuccess,
  isProcessingAction,
  isEditReceiptDialogOpen,
  setIsEditReceiptDialogOpen,
  isCreateReceiptDialogOpen,
  setIsCreateReceiptDialogOpen
}) => {
  // Determine if the edit dialog or create dialog should be open
  const isEditOpen = 
    isEditReceiptDialogOpen || 
    isCreateReceiptDialogOpen || 
    (isDialogOpen && !!selectedReceipt);
  
  // Function to control dialog closing
  const handleDialogChange = (open: boolean) => {
    if (setIsEditReceiptDialogOpen && isEditReceiptDialogOpen) {
      setIsEditReceiptDialogOpen(open);
    }
    if (setIsCreateReceiptDialogOpen && isCreateReceiptDialogOpen) {
      setIsCreateReceiptDialogOpen(open);
    }
    if (!open) {
      setIsDialogOpen(false);
    }
  };

  // Use the separate dialog components
  return (
    <>
      <CreateReceiptDialog
        isOpen={isCreateReceiptDialogOpen || (isDialogOpen && !selectedReceipt)}
        onClose={() => {
          handleDialogChange(false);
          onSubmitSuccess();
        }}
      />

      {selectedReceipt && (
        <>
          <EditReceiptDialog
            isOpen={isEditReceiptDialogOpen || (isDialogOpen && !!selectedReceipt)}
            onClose={() => {
              handleDialogChange(false);
              onSubmitSuccess();
            }}
            receipt={selectedReceipt}
          />

          <ViewReceiptDialog
            isOpen={isViewDialogOpen}
            onClose={() => {
              setIsViewDialogOpen(false);
              onSubmitSuccess();
            }}
            receipt={selectedReceipt}
          />

          <DeleteReceiptDialog
            isOpen={isDeleteDialogOpen}
            onClose={() => {
              setIsDeleteDialogOpen(false);
              onSubmitSuccess();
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
