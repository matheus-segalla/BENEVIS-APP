
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import ReceiptDetails from "../ReceiptDetails";
import { useReceipts } from "@/hooks/useReceipts";
import type { Receipt } from "@/types/receipts";
import DocumentViewHeader from "@/components/shared/DocumentViewHeader";

type ViewReceiptDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  receipt: Receipt;
};

const ViewReceiptDialog: React.FC<ViewReceiptDialogProps> = ({ isOpen, onClose, receipt }) => {
  const [fullReceipt, setFullReceipt] = useState<Receipt | null>(null);
  const { loadReceiptWithItems } = useReceipts();
  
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
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
        {fullReceipt ? (
          <div className="flex flex-col h-full">
            <DocumentViewHeader 
              title="Detalhes do Recibo" 
              onClose={onClose} 
              variant="receipt"
            />
            <div className="p-6">
              <ReceiptDetails receipt={fullReceipt} onClose={onClose} />
            </div>
          </div>
        ) : (
          <div className="py-8 text-center">
            <p>Carregando detalhes do recibo...</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ViewReceiptDialog;
