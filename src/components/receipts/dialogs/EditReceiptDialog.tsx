
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useReceipts } from "@/hooks/useReceipts";
import type { Receipt, ReceiptItem } from "@/types/receipts";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import ReceiptDialogHeader from "../dialog/ReceiptDialogHeader";
import ReceiptDialogContent from "../dialog/ReceiptDialogContent";
import ReceiptDialogFooter from "../dialog/ReceiptDialogFooter";
import { useReceiptItems } from "@/hooks/useReceiptItems";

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
  const { items, total, addItem, removeItem, updateItem, resetItems } = useReceiptItems([]);
  const [discount, setDiscount] = useState(0);
  
  useEffect(() => {
    if (isOpen && receipt && receipt.id !== lastLoadedId) {
      const fetchFullReceipt = async () => {
        setLastLoadedId(receipt.id);
        const data = await loadReceiptWithItems(receipt.id);
        if (data) {
          setFullReceipt(data);
          setDiscount(data.discount || 0);
          // Carrega os itens no hook useReceiptItems
          resetItems(data.items || []);
        }
      };
      
      fetchFullReceipt();
    }
  }, [isOpen, receipt, loadReceiptWithItems, lastLoadedId, resetItems]);
  
  // Limpa os dados quando o diálogo é fechado
  useEffect(() => {
    if (!isOpen) {
      setFullReceipt(null);
      resetItems([]);
    }
  }, [isOpen, resetItems]);
  
  const handleSubmit = async (formData: any, submitItems: ReceiptItem[]) => {
    if (!fullReceipt) return;
    
    setIsSubmitting(true);
    try {
      const result = await updateReceipt(fullReceipt.id, formData, submitItems);
      if (result) {
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleDiscountChange = (value: number) => {
    setDiscount(value);
  };
  
  const isLoading = isOpen && receipt && (isReceiptLoading(receipt.id) || !fullReceipt);
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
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
            />
            
            <ReceiptDialogFooter
              total={total}
              receipt={fullReceipt}
              isSubmitting={isSubmitting}
              discount={discount}
              onDiscountChange={handleDiscountChange}
            />
          </>
        ) : (
          <div className="py-8 text-center flex-1">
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
