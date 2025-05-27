import React, { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useReceipts } from "@/hooks/useReceipts";
import type { ReceiptItem } from "@/types/receipts";
import ReceiptDialogHeader from "../dialog/ReceiptDialogHeader";
import ReceiptDialogContent from "../dialog/ReceiptDialogContent";
import ReceiptDialogFooter from "../dialog/ReceiptDialogFooter";
import { useReceiptItems } from "@/hooks/useReceiptItems";
import { toast } from "sonner";
import { SellerType } from "@/components/shared/SellerSelect";
import { useDiscountLogic } from "../form/useDiscountLogic";

type CreateReceiptDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

const CreateReceiptDialog: React.FC<CreateReceiptDialogProps> = ({ isOpen, onClose }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addReceipt } = useReceipts();
  const { items, total, addItem, removeItem, updateItem, resetItems } = useReceiptItems([]);
  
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
  
  // Reset all form data when dialog opens or closes
  useEffect(() => {
    if (isOpen) {
      resetFormState();
    }
  }, [isOpen]);
  
  // Function to reset all form state
  const resetFormState = () => {
    // Reset client data
    setClientName("");
    setClientPhone("");
    setClientAddress("");
    setObservation("");
    setSeller(null);
    
    // Reset items and discount
    resetItems();
    resetDiscount();
    
    console.log("Form state has been reset completely");
  };
  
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
    
    // Use the current state values as the primary source of truth
    const finalClientName = clientName || formData.client_name || "";
    const finalClientPhone = clientPhone || formData.client_phone || "";
    const finalClientAddress = clientAddress || formData.client_address || "";
    const finalObservation = observation || formData.observation || "";
    const finalSeller = seller || formData.seller;
    
    console.log("Final client data to be sent:", {
      finalClientName,
      finalClientPhone,
      finalClientAddress,
      finalObservation,
      finalSeller
    });
    
    if (!finalSeller) {
      toast.error("Erro", {
        description: "Selecione um vendedor"
      });
      console.error("Form submission failed: No seller selected");
      return;
    }
    
    // Create the enriched form data with explicit client information
    const enrichedFormData = {
      client_name: finalClientName,
      client_phone: finalClientPhone,
      client_address: finalClientAddress,
      observation: finalObservation,
      seller: finalSeller,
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
        
        // Reset form state after successful submission before closing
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
  
  // Function to reset form when dialog closes
  const handleDialogClose = () => {
    // Reset form fields
    resetFormState();
    onClose();
  };
  
  // Enhanced client data change handlers with debug logging
  const handleClientNameChange = (value: string) => {
    console.log("CreateReceiptDialog - Client name changed to:", value);
    setClientName(value);
  };

  const handleClientPhoneChange = (value: string) => {
    console.log("CreateReceiptDialog - Client phone changed to:", value);
    setClientPhone(value);
  };

  const handleClientAddressChange = (value: string) => {
    console.log("CreateReceiptDialog - Client address changed to:", value);
    setClientAddress(value);
  };

  const handleObservationChange = (value: string) => {
    console.log("CreateReceiptDialog - Observation changed to:", value);
    setObservation(value);
  };

  const handleSellerChange = (value: SellerType) => {
    console.log("CreateReceiptDialog - Seller changed to:", value);
    setSeller(value);
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleDialogClose()}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden p-0 flex flex-col [&>button]:hidden">
        <ReceiptDialogHeader 
          title="Emitir Novo Recibo"
          onClose={handleDialogClose}
        />
        
        <ReceiptDialogContent
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          items={items}
          addItem={addItem}
          removeItem={removeItem}
          updateItem={updateItem}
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
          onDiscountChange={handleDiscountChange}
          onSubmit={handleSubmit}
        />
      </DialogContent>
    </Dialog>
  );
};

export default CreateReceiptDialog;
