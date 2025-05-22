
import React, { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useReceipts } from "@/hooks/useReceipts";
import type { ReceiptItem } from "@/types/receipts";
import ReceiptDialogHeader from "../dialog/ReceiptDialogHeader";
import ReceiptDialogContent from "../dialog/ReceiptDialogContent";
import ReceiptDialogFooter from "../dialog/ReceiptDialogFooter";
import { useReceiptItems } from "@/hooks/useReceiptItems";
import { toast } from "@/components/ui/use-toast";
import { SellerType } from "@/components/shared/SellerSelect";

type CreateReceiptDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

const CreateReceiptDialog: React.FC<CreateReceiptDialogProps> = ({ isOpen, onClose }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addReceipt } = useReceipts();
  const { items, total, addItem, removeItem, updateItem } = useReceiptItems([]);
  const [discount, setDiscount] = useState(0);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [observation, setObservation] = useState("");
  const [seller, setSeller] = useState<SellerType>(null);
  
  const handleSubmit = async (formData: any) => {
    if (items.length === 0) {
      toast({
        title: "Erro",
        description: "Adicione pelo menos um item ao recibo",
        variant: "destructive"
      });
      return;
    }
    
    // Validate seller is selected
    if (!formData.seller) {
      toast({
        title: "Erro",
        description: "Selecione um vendedor",
        variant: "destructive"
      });
      return;
    }
    
    setIsSubmitting(true);
    try {
      const result = await addReceipt(formData, items);
      if (result) {
        toast({
          title: "Sucesso",
          description: "Recibo emitido com sucesso",
        });
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleDiscountChange = (value: number) => {
    setDiscount(value);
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
