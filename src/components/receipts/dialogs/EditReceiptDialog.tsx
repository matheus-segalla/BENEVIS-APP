
import React from "react";
import type { Receipt } from "@/types/receipts";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import ReceiptDialogHeader from "../dialog/ReceiptDialogHeader";
import ReceiptDialogContent from "../dialog/ReceiptDialogContent";
import ReceiptDialogFooter from "../dialog/ReceiptDialogFooter";
import ResponsiveReceiptDialog from "./ResponsiveReceiptDialog";
import UnsavedChangesDialog from "./UnsavedChangesDialog";
import { useEditReceiptDialog } from "@/hooks/receipts/useEditReceiptDialog";
import { useEditReceiptSubmit } from "./useEditReceiptSubmit";
import { useEditReceiptClientHandlers } from "./EditReceiptClientHandlers";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";

type EditReceiptDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  receipt: Receipt;
};

const EditReceiptDialog: React.FC<EditReceiptDialogProps> = ({ isOpen, onClose, receipt }) => {
  // Use unsaved changes hook
  const {
    hasUnsavedChanges,
    showConfirmDialog,
    setShowConfirmDialog,
    markAsChanged,
    markAsSaved,
    handleCloseAttempt,
    handleConfirmClose,
    handleCancelClose
  } = useUnsavedChanges(isOpen);

  const {
    isSubmitting,
    setIsSubmitting,
    fullReceipt,
    items,
    total,
    addItem,
    removeItem,
    updateItem,
    clientName,
    setClientName,
    clientPhone,
    setClientPhone,
    clientAddress,
    setClientAddress,
    observation,
    setObservation,
    seller,
    setSeller,
    discount,
    handleDiscountChange,
    isLoading,
    updateReceipt
  } = useEditReceiptDialog(isOpen, receipt);

  const { handleSubmit } = useEditReceiptSubmit({
    fullReceipt,
    clientName,
    clientPhone,
    clientAddress,
    observation,
    seller,
    total,
    discount,
    items,
    updateReceipt,
    setIsSubmitting,
    onClose: () => {
      markAsSaved();
      onClose();
    }
  });

  const {
    handleClientNameChange,
    handleClientPhoneChange,
    handleClientAddressChange,
    handleObservationChange,
    handleSellerChange
  } = useEditReceiptClientHandlers({
    setClientName: (value: string) => {
      setClientName(value);
      markAsChanged();
    },
    setClientPhone: (value: string) => {
      setClientPhone(value);
      markAsChanged();
    },
    setClientAddress: (value: string) => {
      setClientAddress(value);
      markAsChanged();
    },
    setObservation: (value: string) => {
      setObservation(value);
      markAsChanged();
    },
    setSeller: (value: any) => {
      setSeller(value);
      markAsChanged();
    }
  });

  // Enhanced item handlers that mark as changed
  const handleAddItemLocal = (item: any) => {
    const result = addItem(item);
    if (result) {
      markAsChanged();
    }
    return result;
  };

  const handleRemoveItemLocal = (index: number) => {
    const result = removeItem(index);
    if (result) {
      markAsChanged();
    }
    return result;
  };

  const handleUpdateItemLocal = (index: number, updates: any) => {
    updateItem(index, updates);
    markAsChanged();
  };

  const handleDiscountChangeLocal = (value: number) => {
    handleDiscountChange(value);
    markAsChanged();
  };

  // Handle close attempt
  const handleCloseAttemptLocal = () => {
    return handleCloseAttempt(onClose);
  };

  // Handle confirm close
  const handleConfirmCloseLocal = () => {
    handleConfirmClose(onClose);
  };
  
  return (
    <>
      <ResponsiveReceiptDialog 
        isOpen={isOpen} 
        onOpenChange={(open) => !open && handleCloseAttemptLocal()}
        preventCloseOnOutsideClick={hasUnsavedChanges}
        onCloseAttempt={handleCloseAttemptLocal}
      >
        <ReceiptDialogHeader
          title="Editar Recibo"
          onClose={handleCloseAttemptLocal}
        />
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 flex-1">
            <LoadingSpinner size={32} className="text-receipt-600 mb-4" />
            <p className="text-muted-foreground">Carregando dados do recibo...</p>
          </div>
        ) : fullReceipt ? (
          <>
            <ReceiptDialogContent
              receipt={fullReceipt}
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
              items={items}
              addItem={handleAddItemLocal}
              removeItem={handleRemoveItemLocal}
              updateItem={handleUpdateItemLocal}
              clientData={{
                clientName,
                clientPhone,
                clientAddress,
                observation,
                seller
              }}
              onClientDataChange={{
                setClientName: handleClientNameChange,
                setClientPhone: handleClientPhoneChange,
                setClientAddress: handleClientAddressChange,
                setObservation: handleObservationChange,
                setSeller: handleSellerChange
              }}
            />
            
            <ReceiptDialogFooter
              total={total}
              isSubmitting={isSubmitting}
              discount={discount}
              onDiscountChange={handleDiscountChangeLocal}
              onSubmit={handleSubmit}
            />
          </>
        ) : (
          <div className="py-8 text-center flex-1">
            <p className="text-red-500">Não foi possível carregar os dados do recibo.</p>
            <button 
              onClick={() => receipt && receipt.id && updateReceipt}
              className="mt-2 text-receipt-600 hover:text-receipt-800 underline"
            >
              Tentar novamente
            </button>
          </div>
        )}
      </ResponsiveReceiptDialog>

      {/* Confirmation Dialog */}
      <UnsavedChangesDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        onConfirm={handleConfirmCloseLocal}
        onCancel={handleCancelClose}
      />
    </>
  );
};

export default EditReceiptDialog;
