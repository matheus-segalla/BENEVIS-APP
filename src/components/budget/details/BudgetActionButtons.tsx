
import React from "react";
import { Button } from "@/components/ui/button";
import { FileText, Printer } from "lucide-react";

interface BudgetActionButtonsProps {
  onPrintPDF: () => void;
  onDownloadPDF: () => void;
  onClose: () => void;
}

const BudgetActionButtons: React.FC<BudgetActionButtonsProps> = ({ onPrintPDF, onDownloadPDF, onClose }) => {
  return (
    <div className="flex justify-end space-x-2">
      <Button variant="outline" onClick={onDownloadPDF} className="flex items-center gap-2">
        <FileText className="h-4 w-4" />
        Baixar PDF
      </Button>
      <Button variant="outline" onClick={onPrintPDF} className="flex items-center gap-2">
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

export default BudgetActionButtons;
