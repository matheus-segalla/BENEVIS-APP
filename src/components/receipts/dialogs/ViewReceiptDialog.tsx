
import React, { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import ReceiptDetails from "../ReceiptDetails";
import { useReceipts } from "@/hooks/useReceipts";
import type { Receipt } from "@/types/receipts";
import DocumentViewHeader from "@/components/shared/DocumentViewHeader";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { handleReceiptPrint, generatePDF } from "../print";
import { toast } from "sonner";

type ViewReceiptDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  receipt: Receipt;
};

const ViewReceiptDialog: React.FC<ViewReceiptDialogProps> = ({ isOpen, onClose, receipt }) => {
  const [fullReceipt, setFullReceipt] = useState<Receipt | null>(null);
  const [lastLoadedId, setLastLoadedId] = useState<string | null>(null);
  const { loadReceiptWithItems, isReceiptLoading } = useReceipts();
  const printRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (isOpen && receipt && receipt.id !== lastLoadedId) {
      const fetchFullReceipt = async () => {
        try {
          setLastLoadedId(receipt.id);
          const data = await loadReceiptWithItems(receipt.id);
          if (data) {
            console.log("Receipt data loaded successfully:", data);
            setFullReceipt(data);
          } else {
            console.error("Failed to load receipt details, null data returned");
            toast.error("Falha ao carregar detalhes do recibo");
          }
        } catch (error) {
          console.error("Error loading receipt:", error);
          toast.error("Erro ao carregar detalhes do recibo");
        }
      };
      
      fetchFullReceipt();
    }
  }, [isOpen, receipt, loadReceiptWithItems, lastLoadedId]);
  
  useEffect(() => {
    if (!isOpen) {
      setFullReceipt(null);
    }
  }, [isOpen]);
  
  const handlePrint = () => {
    if (printRef.current && fullReceipt) {
      try {
        console.log("Initiating receipt print process");
        console.log("Print reference exists:", !!printRef.current);
        console.log("Print ref HTML content:", printRef.current.innerHTML.substring(0, 100) + "...");
        handleReceiptPrint(printRef.current);
        toast.success("Impressão iniciada");
      } catch (error) {
        console.error("Print error:", error);
        toast.error("Falha ao imprimir recibo");
      }
    } else {
      console.error("Print reference not found or receipt data missing", { 
        printRef: !!printRef.current, 
        receipt: !!fullReceipt 
      });
      toast.error("Não foi possível preparar o recibo para impressão");
    }
  };

  const handleExportPDF = () => {
    if (printRef.current && fullReceipt) {
      try {
        console.log("Generating PDF for receipt");
        console.log("PDF reference exists:", !!printRef.current);
        console.log("PDF ref HTML content:", printRef.current.innerHTML.substring(0, 100) + "...");
        generatePDF(printRef.current, fullReceipt);
        toast.success("PDF gerado com sucesso");
      } catch (error) {
        console.error("PDF generation error:", error);
        toast.error("Falha ao gerar PDF do recibo");
      }
    } else {
      console.error("Print reference not found or receipt data missing for PDF generation", {
        printRef: !!printRef.current,
        receipt: !!fullReceipt
      });
      toast.error("Não foi possível gerar o PDF do recibo");
    }
  };
  
  const isLoading = isOpen && receipt && (isReceiptLoading(receipt.id) || !fullReceipt);
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl h-[90vh] max-h-[90vh] p-0 flex flex-col">
        <DialogTitle className="sr-only">Detalhes do Recibo</DialogTitle>
        
        {/* Fixed Header */}
        <DocumentViewHeader 
          title="Detalhes do Recibo" 
          onClose={onClose}
          onPrint={handlePrint}
          onExportPDF={handleExportPDF}
          variant="receipt"
          className="flex-shrink-0"
        />
        
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <LoadingSpinner size={32} className="text-receipt-600 mb-4" />
              <p className="text-muted-foreground">Carregando detalhes do recibo...</p>
            </div>
          ) : fullReceipt ? (
            <div className="p-6">
              <ReceiptDetails 
                receipt={fullReceipt} 
                onClose={onClose}
                printRef={printRef}
              />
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
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewReceiptDialog;
