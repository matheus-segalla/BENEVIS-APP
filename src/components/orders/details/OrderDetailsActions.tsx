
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
      <Button 
        variant="outline" 
        onClick={onDownloadPDF} 
        className="flex items-center gap-2 hover:bg-blue-100 border-blue-200 text-blue-700 transition-colors duration-200"
      >
        <FileText className="h-4 w-4" />
        Baixar PDF
      </Button>
      <Button 
        variant="outline" 
        onClick={onPrint} 
        className="flex items-center gap-2 hover:bg-blue-100 border-blue-200 text-blue-700 transition-colors duration-200"
      >
        <Printer className="h-4 w-4" />
        Imprimir
      </Button>
      <Button 
        variant="default" 
        onClick={onClose}
        className="bg-blue-600 hover:bg-blue-700 transition-colors duration-200"
      >
        Fechar
      </Button>
    </div>
  );
};

export default OrderDetailsActions;
