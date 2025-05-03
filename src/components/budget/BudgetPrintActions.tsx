
import React from "react";
import { Button } from "@/components/ui/button";
import { FileText, Printer } from "lucide-react";

interface BudgetPrintActionsProps {
  onDownloadPDF: () => void;
  onPrint: () => void;
  onClose: () => void;
}

const BudgetPrintActions: React.FC<BudgetPrintActionsProps> = ({ 
  onDownloadPDF, 
  onPrint, 
  onClose 
}) => {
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
      <Button 
        variant="outline" 
        onClick={onClose}
        className="flex items-center gap-2"
      >
        Fechar
      </Button>
    </div>
  );
};

export default BudgetPrintActions;
