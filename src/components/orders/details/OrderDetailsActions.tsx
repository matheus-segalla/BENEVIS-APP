
import React from "react";
import { Button } from "@/components/ui/button";
import { Printer, FileText, Receipt, ShoppingCart } from "lucide-react";

type OrderDetailsActionsProps = {
  onPrint: () => void;
  onDownloadPDF: () => void;
  onClose: () => void;
  isReceipt?: boolean;
};

const OrderDetailsActions: React.FC<OrderDetailsActionsProps> = ({ 
  onPrint, 
  onDownloadPDF, 
  onClose,
  isReceipt = false
}) => {
  return (
    <div className="flex justify-end gap-2 mt-6 border-t pt-4">
      <Button onClick={onPrint} variant="outline" className="flex items-center gap-1" size="sm">
        <Printer className="h-4 w-4" />
        <span>Imprimir</span>
      </Button>
      <Button onClick={onDownloadPDF} variant="outline" className="flex items-center gap-1" size="sm">
        <FileText className="h-4 w-4" />
        <span>Baixar PDF</span>
      </Button>
      <Button onClick={onClose} className="flex items-center gap-1" size="sm">
        {isReceipt ? (
          <Receipt className="h-4 w-4" />
        ) : (
          <ShoppingCart className="h-4 w-4" />
        )}
        <span>Fechar {isReceipt ? "Recibo" : "Pedido"}</span>
      </Button>
    </div>
  );
};

export default OrderDetailsActions;
