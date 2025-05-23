
import React, { useState } from "react";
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
  const { items, total, addItem, removeItem, updateItem } = useReceiptItems([]);
  
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [observation, setObservation] = useState("");
  // Initialize with a default seller value rather than null
  const [seller, setSeller] = useState<SellerType>('matheus');
  
  // Use our new discount logic hook
  const { discount, handleDiscountChange } = useDiscountLogic({
    initialDiscount: 0,
    total
  });
  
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
    
    console.log("Submitting receipt form with seller:", finalSeller);
    
    // Ensure the seller is explicitly included in the formData
    const enrichedFormData = {
      ...formData,
      seller: finalSeller
    };
    
    setIsSubmitting(true);
    try {
      const result = await addReceipt(enrichedFormData, items);
      if (result) {
        console.log("Receipt created successfully with seller:", result.seller);
        onClose();
      } else {
        console.error("Receipt creation returned null result");
      }
    } catch (error) {
      console.error("Exception during receipt creation:", error);
      toast.error("Erro ao criar recibo");
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
        <ReceiptDialogHeader 
          title="Emitir Novo Recibo"
          onClose={onClose}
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
