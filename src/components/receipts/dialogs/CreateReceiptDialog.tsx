
import React, { useState, useEffect, useCallback } from "react";
import { useReceipts } from "@/hooks/useReceipts";
import type { ReceiptItem } from "@/types/receipts";
import ReceiptDialogHeader from "../dialog/ReceiptDialogHeader";
import ReceiptDialogContent from "../dialog/ReceiptDialogContent";
import ReceiptDialogFooter from "../dialog/ReceiptDialogFooter";
import ResponsiveReceiptDialog from "./ResponsiveReceiptDialog";
import UnsavedChangesDialog from "./UnsavedChangesDialog";
import { useReceiptItems } from "@/hooks/useReceiptItems";
import { toast } from "sonner";
import { SellerType } from "@/components/shared/SellerSelect";
import { useDiscountLogic } from "../form/useDiscountLogic";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";

type CreateReceiptDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

const CreateReceiptDialog: React.FC<CreateReceiptDialogProps> = ({ isOpen, onClose }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addReceipt } = useReceipts();
  const { items, total, addItem, removeItem, updateItem, resetItems } = useReceiptItems([]);
  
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
  
  // Initialize client data state with default values
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [observation, setObservation] = useState("");
  const [seller, setSeller] = useState<SellerType>(null);
  
  // Use discount logic hook
  const { discount, handleDiscountChange, resetDiscount } = useDiscountLogic({
    initialDiscount: 0,
    total
  });
  
  // Function to reset all form state - memoized to prevent re-renders
  const resetFormState = useCallback(() => {
    setClientName("");
    setClientPhone("");
    setClientAddress("");
    setObservation("");
    setSeller(null);
    resetItems();
    resetDiscount();
    console.log("Form state has been reset completely");
  }, [resetItems, resetDiscount]);
  
  // Reset all form data when dialog opens
  useEffect(() => {
    if (isOpen) {
      resetFormState();
    }
  }, [isOpen, resetFormState]);

  // Enhanced handlers that mark as changed - memoized to prevent re-renders
  const handleAddItemLocal = useCallback((newItem: Omit<ReceiptItem, "id">) => {
    const result = addItem(newItem);
    if (result) {
      markAsChanged();
    }
    return result;
  }, [addItem, markAsChanged]);

  const handleRemoveItemLocal = useCallback((index: number) => {
    const result = removeItem(index);
    if (result) {
      markAsChanged();
    }
    return result;
  }, [removeItem, markAsChanged]);

  const handleUpdateItemLocal = useCallback((index: number, updatedFields: Partial<ReceiptItem>) => {
    updateItem(index, updatedFields);
    markAsChanged();
  }, [updateItem, markAsChanged]);

  const handleDiscountChangeLocal = useCallback((value: number) => {
    handleDiscountChange(value);
    markAsChanged();
  }, [handleDiscountChange, markAsChanged]);
  
  // Enhanced client data change handlers with debug logging - memoized
  const handleClientNameChange = useCallback((value: string) => {
    console.log("CreateReceiptDialog - Client name changed to:", value);
    setClientName(value);
    markAsChanged();
  }, [markAsChanged]);

  const handleClientPhoneChange = useCallback((value: string) => {
    console.log("CreateReceiptDialog - Client phone changed to:", value);
    setClientPhone(value);
    markAsChanged();
  }, [markAsChanged]);

  const handleClientAddressChange = useCallback((value: string) => {
    console.log("CreateReceiptDialog - Client address changed to:", value);
    setClientAddress(value);
    markAsChanged();
  }, [markAsChanged]);

  const handleObservationChange = useCallback((value: string) => {
    console.log("CreateReceiptDialog - Observation changed to:", value);
    setObservation(value);
    markAsChanged();
  }, [markAsChanged]);

  const handleSellerChange = useCallback((value: SellerType) => {
    console.log("CreateReceiptDialog - Seller changed to:", value);
    setSeller(value);
    markAsChanged();
  }, [markAsChanged]);

  // Handle close attempt - memoized
  const handleCloseAttemptLocal = useCallback(() => {
    return handleCloseAttempt(onClose);
  }, [handleCloseAttempt, onClose]);

  // Handle confirm close - memoized
  const handleConfirmCloseLocal = useCallback(() => {
    handleConfirmClose(() => {
      resetFormState();
      onClose();
    });
  }, [handleConfirmClose, resetFormState, onClose]);
  
  const handleSubmit = async (formData: any) => {
    console.log("=== CREATE RECEIPT DIALOG - SUBMIT START ===");
    console.log("Items count:", items.length);
    console.log("Current client state:", {
      clientName,
      clientPhone,
      clientAddress,
      observation,
      seller
    });
    console.log("Form data received:", formData);
    
    if (items.length === 0) {
      toast.error("Erro", {
        description: "Adicione pelo menos um item ao recibo"
      });
      return;
    }
    
    if (!seller) {
      toast.error("Erro", {
        description: "Selecione um vendedor"
      });
      console.error("Form submission failed: No seller selected");
      return;
    }
    
    // Create the enriched form data with explicit client information
    const enrichedFormData = {
      client_name: clientName,
      client_phone: clientPhone,
      client_address: clientAddress,
      observation: observation,
      seller: seller,
      receipt_date: new Date(),
      total: formData.total || (total - discount),
      discount: discount > 0 ? discount : undefined
    };
    
    console.log("Enriched form data being sent to addReceipt:", enrichedFormData);
    
    setIsSubmitting(true);
    try {
      const result = await addReceipt(enrichedFormData, items);
      if (result) {
        console.log("Receipt created successfully with client data:", {
          client_name: result.client_name,
          client_phone: result.client_phone,
          client_address: result.client_address,
          seller: result.seller
        });
        toast.success("Recibo criado com sucesso");
        
        // Mark as saved and reset form state after successful submission
        markAsSaved();
        resetFormState();
        onClose();
      } else {
        console.error("Receipt creation returned null result");
        toast.error("Erro ao criar recibo");
      }
    } catch (error) {
      console.error("Exception during receipt creation:", error);
      toast.error("Erro ao criar recibo");
    } finally {
      setIsSubmitting(false);
    }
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
          title="Emitir Novo Recibo"
          onClose={handleCloseAttemptLocal}
        />
        
        <ReceiptDialogContent
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          items={items}
          addItem={handleAddItemLocal}
          removeItem={handleRemoveItemLocal}
          updateItem={handleUpdateItemLocal}
          onClientDataChange={{
            setClientName: handleClientNameChange,
            setClientPhone: handleClientPhoneChange,
            setClientAddress: handleClientAddressChange,
            setObservation: handleObservationChange,
            setSeller: handleSellerChange
          }}
          clientData={{
            clientName,
            clientPhone,
            clientAddress,
            observation,
            seller
          }}
        />
        
        <ReceiptDialogFooter
          total={total}
          isSubmitting={isSubmitting}
          discount={discount}
          onDiscountChange={handleDiscountChangeLocal}
          onSubmit={handleSubmit}
        />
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

export default CreateReceiptDialog;
