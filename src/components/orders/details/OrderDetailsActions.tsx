
import React from "react";
import { Button } from "@/components/ui/button";
import { FileText, Printer } from "lucide-react";

type OrderDetailsActionsProps = {
  onPrint: () => void;
  onDownloadPDF: () => void;
  onClose: () => void;
};

const OrderDetailsActions: React.FC<OrderDetailsActionsProps> = ({ onPrint, onDownloadPDF, onClose }) => {
  return (
    <div className="flex justify-end space-x-2">
      <Button variant="outline" onClick={onDownloadPDF} className="flex items-center gap-2 hover:bg-blue-100 transition-colors">
        <FileText className="h-4 w-4" />
        Baixar PDF
      </Button>
      <Button variant="outline" onClick={onPrint} className="flex items-center gap-2 hover:bg-blue-100 transition-colors">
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
