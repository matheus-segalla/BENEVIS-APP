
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
  const loadingRef = useRef(false);
  
  // Simplified loading logic with guards to prevent loops
  useEffect(() => {
    const shouldLoad = isOpen && 
                      receipt && 
                      receipt.id && 
                      receipt.id !== lastLoadedId && 
                      !loadingRef.current &&
                      !isReceiptLoading(receipt.id);

    if (shouldLoad) {
      loadingRef.current = true;
      
      const fetchFullReceipt = async () => {
        console.log("=== VIEW RECEIPT DIALOG - LOADING RECEIPT ===", { receiptId: receipt.id });
        
        try {
          setLastLoadedId(receipt.id);
          const data = await loadReceiptWithItems(receipt.id);
          
          if (data) {
            console.log("=== VIEW RECEIPT DIALOG - RECEIPT LOADED ===", {
              receiptId: data.id,
              itemsCount: data.items?.length || 0
            });
            setFullReceipt(data);
          } else {
            console.error("VIEW RECEIPT DIALOG - Failed to load receipt data");
            toast.error("Falha ao carregar detalhes do recibo");
          }
        } catch (error) {
          console.error("VIEW RECEIPT DIALOG - Error loading receipt:", error);
          toast.error("Erro ao carregar detalhes do recibo");
        } finally {
          loadingRef.current = false;
        }
      };
      
      fetchFullReceipt();
    }
  }, [isOpen, receipt?.id, lastLoadedId, isReceiptLoading, loadReceiptWithItems]);
  
  // Clean up when dialog closes
  useEffect(() => {
    if (!isOpen) {
      console.log("=== VIEW RECEIPT DIALOG - DIALOG CLOSED (CLEANUP) ===");
      setFullReceipt(null);
      loadingRef.current = false;
      // Don't reset lastLoadedId to avoid unnecessary reloads
    }
  }, [isOpen]);
  
  const handlePrint = () => {
    if (printRef.current && fullReceipt) {
      try {
        console.log("VIEW RECEIPT DIALOG - Initiating print");
        handleReceiptPrint(printRef.current);
        toast.success("Impressão iniciada");
      } catch (error) {
        console.error("VIEW RECEIPT DIALOG - Print error:", error);
        toast.error("Falha ao imprimir recibo");
      }
    } else {
      console.error("VIEW RECEIPT DIALOG - Print reference or receipt data missing");
      toast.error("Não foi possível preparar o recibo para impressão");
    }
  };

  const handleExportPDF = () => {
    if (printRef.current && fullReceipt) {
      try {
        console.log("VIEW RECEIPT DIALOG - Generating PDF");
        generatePDF(printRef.current, fullReceipt);
        toast.success("PDF gerado com sucesso");
      } catch (error) {
        console.error("VIEW RECEIPT DIALOG - PDF generation error:", error);
        toast.error("Falha ao gerar PDF do recibo");
      }
    } else {
      console.error("VIEW RECEIPT DIALOG - PDF reference or receipt data missing");
      toast.error("Não foi possível gerar o PDF do recibo");
    }
  };
  
  const isLoading = isOpen && receipt && (isReceiptLoading(receipt.id) || !fullReceipt || loadingRef.current);
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) {
        console.log("=== VIEW RECEIPT DIALOG - DIALOG CHANGE TO CLOSE ===");
        onClose();
      }
    }}>
      <DialogContent className="max-w-4xl h-[90vh] max-h-[90vh] p-0 flex flex-col [&>button]:hidden">
        <DialogTitle className="sr-only">Detalhes do Recibo</DialogTitle>
        
        {/* Fixed Header */}
        <DocumentViewHeader 
          title="Detalhes do Recibo" 
          onClose={() => {
            console.log("=== VIEW RECEIPT DIALOG - HEADER CLOSE ===");
            onClose();
          }}
          variant="receipt"
          className="flex-shrink-0"
        />
        
        {/* Content */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 flex-1">
            <LoadingSpinner size={32} className="text-receipt-600 mb-4" />
            <p className="text-muted-foreground">Carregando detalhes do recibo...</p>
          </div>
        ) : fullReceipt ? (
          <ReceiptDetails 
            receipt={fullReceipt} 
            onClose={() => {
              console.log("=== VIEW RECEIPT DIALOG - RECEIPT DETAILS CLOSE ===");
              onClose();
            }}
            printRef={printRef}
            onPrint={handlePrint}
            onDownloadPDF={handleExportPDF}
          />
        ) : (
          <div className="py-8 text-center flex-1">
            <p className="text-red-500">Não foi possível carregar os detalhes do recibo.</p>
            <button 
              onClick={() => {
                console.log("=== VIEW RECEIPT DIALOG - RETRY BUTTON ===");
                loadingRef.current = false;
                setLastLoadedId(null);
              }}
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
