
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import ReceiptForm from "../ReceiptForm";
import { useReceipts } from "@/hooks/useReceipts";
import type { Receipt, ReceiptItem } from "@/types/receipts";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import DocumentViewHeader from "@/components/shared/DocumentViewHeader";

type EditReceiptDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  receipt: Receipt;
};

const EditReceiptDialog: React.FC<EditReceiptDialogProps> = ({ isOpen, onClose, receipt }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fullReceipt, setFullReceipt] = useState<Receipt | null>(null);
  const [lastLoadedId, setLastLoadedId] = useState<string | null>(null);
  const { loadReceiptWithItems, updateReceipt, isReceiptLoading } = useReceipts();
  
  useEffect(() => {
    if (isOpen && receipt && receipt.id !== lastLoadedId) {
      const fetchFullReceipt = async () => {
        setLastLoadedId(receipt.id);
        const data = await loadReceiptWithItems(receipt.id);
        if (data) {
          setFullReceipt(data);
        }
      };
      
      fetchFullReceipt();
    }
  }, [isOpen, receipt, loadReceiptWithItems, lastLoadedId]);
  
  // Limpa os dados quando o diálogo é fechado
  useEffect(() => {
    if (!isOpen) {
      setFullReceipt(null);
    }
  }, [isOpen]);
  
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
  
  const isLoading = isOpen && receipt && (isReceiptLoading(receipt.id) || !fullReceipt);
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
        <DocumentViewHeader
          title="Editar Recibo"
          onClose={onClose}
          variant="receipt"
        />
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center flex-1 py-12">
            <LoadingSpinner size={32} className="text-receipt-600 mb-4" />
            <p className="text-muted-foreground">Carregando dados do recibo...</p>
          </div>
        ) : fullReceipt ? (
          <div className="flex-1 overflow-auto px-6 py-6">
            <ReceiptForm
              receipt={fullReceipt}
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
              fixedFooter={true}
            />
          </div>
        ) : (
          <div className="py-8 text-center">
            <p className="text-red-500">Não foi possível carregar os dados do recibo.</p>
            <button 
              onClick={() => loadReceiptWithItems(receipt.id)}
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
