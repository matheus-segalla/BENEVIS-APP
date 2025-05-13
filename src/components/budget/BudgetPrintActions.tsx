
import React from "react";
import { Button } from "@/components/ui/button";
import { FileText, Printer, GitPullRequestArrow } from "lucide-react";

interface BudgetPrintActionsProps {
  onDownloadPDF: () => void;
  onPrint: () => void;
  onClose: () => void;
  onTransformToOrder?: () => void;
}

const BudgetPrintActions: React.FC<BudgetPrintActionsProps> = ({
  onDownloadPDF,
  onPrint,
  onClose,
  onTransformToOrder
}) => {
  return (
    <div className="flex justify-end space-x-2 flex-wrap gap-2">
      {onTransformToOrder && (
        <Button 
          variant="budget" 
          onClick={onTransformToOrder} 
          className="flex items-center gap-2"
        >
          <GitPullRequestArrow className="h-4 w-4" />
          Transformar em Pedido
        </Button>
      )}
      <Button variant="outline" onClick={onDownloadPDF} className="flex items-center gap-2">
        <FileText className="h-4 w-4" />
        Baixar PDF
      </Button>
      <Button variant="outline" onClick={onPrint} className="flex items-center gap-2">
        <Printer className="h-4 w-4" />
        Imprimir
      </Button>
    </div>
  );
};

export default BudgetPrintActions;
