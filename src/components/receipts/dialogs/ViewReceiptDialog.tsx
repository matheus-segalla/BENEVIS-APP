
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import ReceiptDetails from "../ReceiptDetails";
import { useReceipts } from "@/hooks/useReceipts";
import type { Receipt } from "@/types/receipts";
import DocumentViewHeader from "@/components/shared/DocumentViewHeader";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

type ViewReceiptDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  receipt: Receipt;
};

const ViewReceiptDialog: React.FC<ViewReceiptDialogProps> = ({ isOpen, onClose, receipt }) => {
  const [fullReceipt, setFullReceipt] = useState<Receipt | null>(null);
  const [lastLoadedId, setLastLoadedId] = useState<string | null>(null);
  const { loadReceiptWithItems, isReceiptLoading } = useReceipts();
  
  useEffect(() => {
    if (isOpen && receipt && receipt.id !== lastLoadedId) {
      const fetchFullReceipt = async () => {
        // Já temos dados básicos, só precisamos buscar se o recibo completo ainda não foi carregado
        setLastLoadedId(receipt.id);
        const data = await loadReceiptWithItems(receipt.id);
        if (data) {
          setFullReceipt(data);
        }
      };
      
      fetchFullReceipt();
    }
  }, [isOpen, receipt, loadReceiptWithItems, lastLoadedId]);
  
  // Quando o diálogo for fechado, limpar o estado
  useEffect(() => {
    if (!isOpen) {
      // Mantém o último ID carregado para evitar recarregamentos desnecessários
      // mas limpa os dados do recibo
      setFullReceipt(null);
    }
  }, [isOpen]);
  
  const isLoading = isOpen && receipt && (isReceiptLoading(receipt.id) || !fullReceipt);
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
        <DocumentViewHeader 
          title="Detalhes do Recibo" 
          onClose={onClose} 
          variant="receipt"
        />
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <LoadingSpinner size={32} className="text-receipt-600 mb-4" />
            <p className="text-muted-foreground">Carregando detalhes do recibo...</p>
          </div>
        ) : fullReceipt ? (
          <div className="p-6">
            <ReceiptDetails receipt={fullReceipt} onClose={onClose} />
          </div>
        ) : (
          <div className="py-8 text-center">
            <p className="text-red-500">Não foi possível carregar os detalhes do recibo.</p>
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

export default ViewReceiptDialog;
