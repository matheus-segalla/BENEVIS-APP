
import React from "react";
import { Button } from "@/components/ui/button";
import { FileText, Printer } from "lucide-react";
import type { Order } from "@/types/orders";

type OrderDetailsActionsProps = {
  onPrint: () => void;
  onDownloadPDF: () => void;
  onClose: () => void;
  order?: Order; // Add this to maintain compatibility with existing code
};

const OrderDetailsActions: React.FC<OrderDetailsActionsProps> = ({ onPrint, onDownloadPDF, onClose }) => {
  return (
    <div className="flex justify-end space-x-2">
      <Button variant="outline" onClick={onDownloadPDF} className="flex items-center gap-2">
        <FileText className="h-4 w-4" />
        Baixar PDF
      </Button>
      <Button variant="outline" onClick={onPrint} className="flex items-center gap-2">
        <Printer className="h-4 w-4" />
        Imprimir
      </Button>
      <Button variant="default" onClick={onClose}>
        Fechar
      </Button>
    </div>
  );
};

export default OrderDetailsActions;
