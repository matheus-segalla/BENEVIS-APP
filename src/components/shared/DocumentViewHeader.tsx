
import React from "react";
import { X, FilePlus, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import PrintOptions from "@/components/shared/PrintOptions";
import { cn } from "@/lib/utils";

type DocumentViewHeaderProps = {
  title: string;
  onClose: () => void;
  onExportPDF?: () => void;
  onPrint?: () => void;
  className?: string;
  variant?: "order" | "receipt" | "budget";
};

const DocumentViewHeader: React.FC<DocumentViewHeaderProps> = ({
  title,
  onClose,
  onExportPDF,
  onPrint,
  className,
  variant = "order"
}) => {
  const variantClasses = {
    order: "bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200",
    receipt: "bg-gradient-to-r from-receipt-50 to-orange-100 border-receipt-200",
    budget: "bg-gradient-to-r from-budget-50 to-purple-100 border-budget-200"
  };

  // Check if onClose is a meaningful function (not empty)
  const showCloseButton = onClose.toString() !== "() => {}";

  return (
    <div className={cn("p-3 border-b flex flex-col space-y-2", variantClasses[variant], className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">{title}</h2>
        {showCloseButton && (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose} 
            className="h-8 w-8 rounded-full bg-white shadow-sm border hover:bg-gray-100" 
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
      
      <div className="flex items-center justify-between flex-wrap gap-2">
        <PrintOptions />
        
        <div className="flex gap-2">
          {onExportPDF && (
            <Button 
              variant={variant === "receipt" ? "receipt" : variant === "budget" ? "budget" : "default"}
              size="sm"
              onClick={onExportPDF}
              className="text-xs"
            >
              <FilePlus className="h-4 w-4 mr-1" />
              Exportar PDF
            </Button>
          )}
          
          {onPrint && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={onPrint}
              className="text-xs"
            >
              <Printer className="h-4 w-4 mr-1" />
              Imprimir
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentViewHeader;
