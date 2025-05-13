
import React, { useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import BudgetDetails from "./BudgetDetails";
import type { Budget } from "@/types/budget";
import DocumentViewHeader from "@/components/shared/DocumentViewHeader";
import { useBudgetPrint } from "./useBudgetPrint";

type ViewBudgetDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  budget?: Budget;
};

const ViewBudgetDialog = ({ isOpen, onOpenChange, budget }: ViewBudgetDialogProps) => {
  const { handlePrint, handleDownloadPDF } = useBudgetPrint();
  
  const handleClose = () => {
    onOpenChange(false);
  };

  // Add CSS for print styling
  useEffect(() => {
    // Import the print styles
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/styles/consolidated-print.css';
    link.id = 'consolidated-print-styles';
    
    if (!document.getElementById('consolidated-print-styles')) {
      document.head.appendChild(link);
    }
    
    return () => {
      const existingLink = document.getElementById('consolidated-print-styles');
      if (existingLink) {
        existingLink.remove();
      }
    };
  }, []);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0">
        {budget && (
          <div className="flex flex-col h-full">
            <DocumentViewHeader 
              title="Detalhes do Orçamento" 
              onClose={handleClose} 
              onExportPDF={handleDownloadPDF}
              onPrint={handlePrint}
              variant="budget"
            />
            <div className="p-6">
              <BudgetDetails 
                budget={budget} 
                onClose={handleClose} 
              />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ViewBudgetDialog;
