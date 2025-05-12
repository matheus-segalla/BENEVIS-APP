
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ReceiptForm from "../ReceiptForm";
import { useReceipts } from "@/hooks/useReceipts";
import type { Receipt, ReceiptItem } from "@/types/receipts";

type EditReceiptDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  receipt: Receipt;
};

const EditReceiptDialog: React.FC<EditReceiptDialogProps> = ({ isOpen, onClose, receipt }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fullReceipt, setFullReceipt] = useState<Receipt | null>(null);
  const { loadReceiptWithItems, updateReceipt } = useReceipts();
  
  useEffect(() => {
    if (isOpen && receipt) {
      const fetchFullReceipt = async () => {
        const data = await loadReceiptWithItems(receipt.id);
        if (data) {
          setFullReceipt(data);
        }
      };
      
      fetchFullReceipt();
    }
  }, [isOpen, receipt, loadReceiptWithItems]);
  
  const handleSubmit = async (formData: any, items: ReceiptItem[]) => {
    if (!fullReceipt) return;
    
    setIsSubmitting(true);
    try {
      const result = await updateReceipt(fullReceipt.id, formData, items);
      if (result) {
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Recibo</DialogTitle>
        </DialogHeader>
        
        {fullReceipt && (
          <ReceiptForm
            receipt={fullReceipt}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
          />
        )}
        
        {!fullReceipt && (
          <div className="py-8 text-center">
            <p>Carregando dados do recibo...</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default EditReceiptDialog;
