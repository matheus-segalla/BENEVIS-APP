
import React, { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import ReceiptForm from "../ReceiptForm";
import { useReceipts } from "@/hooks/useReceipts";
import type { ReceiptItem } from "@/types/receipts";
import DocumentViewHeader from "@/components/shared/DocumentViewHeader";

type CreateReceiptDialogProps = {
  isOpen: boolean;
  onClose: () => void;
};

const CreateReceiptDialog: React.FC<CreateReceiptDialogProps> = ({ isOpen, onClose }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addReceipt } = useReceipts();
  
  const handleSubmit = async (formData: any, items: ReceiptItem[]) => {
    setIsSubmitting(true);
    try {
      const result = await addReceipt(formData, items);
      if (result) {
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
        <DocumentViewHeader 
          title="Emitir Novo Recibo" 
          onClose={onClose}
          variant="receipt" 
        />
        
        <div className="flex-1 overflow-auto px-6 py-6">
          <ReceiptForm
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            fixedFooter={true}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateReceiptDialog;
