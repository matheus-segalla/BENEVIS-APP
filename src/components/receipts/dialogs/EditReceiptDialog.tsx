
import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { Receipt } from "@/types/receipts";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import ReceiptDialogHeader from "../dialog/ReceiptDialogHeader";
import ReceiptDialogContent from "../dialog/ReceiptDialogContent";
import ReceiptDialogFooter from "../dialog/ReceiptDialogFooter";
import { useEditReceiptDialog } from "@/hooks/receipts/useEditReceiptDialog";
import { useEditReceiptSubmit } from "./useEditReceiptSubmit";
import { useEditReceiptClientHandlers } from "./EditReceiptClientHandlers";

type EditReceiptDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  receipt: Receipt;
};

const EditReceiptDialog: React.FC<EditReceiptDialogProps> = ({ isOpen, onClose, receipt }) => {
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
    onClose
  });

  const {
    handleClientNameChange,
    handleClientPhoneChange,
    handleClientAddressChange,
    handleObservationChange,
    handleSellerChange
  } = useEditReceiptClientHandlers({
    setClientName,
    setClientPhone,
    setClientAddress,
    setObservation,
    setSeller
  });
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
        <ReceiptDialogHeader
          title="Editar Recibo"
          onClose={onClose}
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
              addItem={addItem}
              removeItem={removeItem}
              updateItem={updateItem}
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
              onDiscountChange={handleDiscountChange}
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
      </DialogContent>
    </Dialog>
  );
};

export default EditReceiptDialog;
