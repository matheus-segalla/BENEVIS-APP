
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
  const [seller, setSeller] = useState<SellerType>(null); // Changed from 'matheus' to null
  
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
    setSeller(null); // Changed from 'matheus' to null
    
    // Reset items and discount
    resetItems();
    resetDiscount();
    
    console.log("Form state has been reset completely");
  };
  
  const handleSubmit = async (formData: any) => {
    if (items.length === 0) {
      toast.error("Erro", {
        description: "Adicione pelo menos um item ao recibo"
      });
      return;
    }
    
    // Validate seller is selected with the current state value
    const finalSeller = formData.seller || seller;
    
    if (!finalSeller) {
      toast.error("Erro", {
        description: "Selecione um vendedor"
      });
      console.error("Form submission failed: No seller selected");
      return;
    }
    
    // Log all client data to verify it's being passed correctly
    console.log("Submitting receipt with client data:", {
      clientName: formData.client_name || clientName,
      clientPhone: formData.client_phone || clientPhone,
      clientAddress: formData.client_address || clientAddress,
      observation: formData.observation || observation,
      seller: finalSeller,
      total: formData.total || (total - discount),
      discount: discount > 0 ? discount : undefined,
      items: items.length
    });
    
    // Ensure the seller and client data are explicitly included in the formData
    const enrichedFormData = {
      ...formData,
      client_name: formData.client_name || clientName,
      client_phone: formData.client_phone || clientPhone,
      client_address: formData.client_address || clientAddress,
      observation: formData.observation || observation,
      seller: finalSeller,
      total: formData.total || (total - discount),
      discount: discount > 0 ? discount : undefined
    };
    
    setIsSubmitting(true);
    try {
      const result = await addReceipt(enrichedFormData, items);
      if (result) {
        console.log("Receipt created successfully with seller:", result.seller);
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
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleDialogClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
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
            setClientName,
            setClientPhone,
            setClientAddress,
            setObservation,
            setSeller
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
