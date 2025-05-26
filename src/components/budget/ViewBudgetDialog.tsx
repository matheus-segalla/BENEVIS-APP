
import React from "react";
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
  const { printRef, handlePrint, handleDownloadPDF } = useBudgetPrint();
  
  const handleClose = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] max-h-[90vh] p-0 flex flex-col" aria-describedby="budget-dialog-description">
        {budget && (
          <>
            {/* Fixed Header */}
            <DocumentViewHeader 
              title="Detalhes do Orçamento" 
              onClose={handleClose} 
              variant="budget"
              className="flex-shrink-0"
            />
            
            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <BudgetDetails 
                budget={budget} 
                onClose={handleClose}
                onPrint={handlePrint}
                onDownloadPDF={handleDownloadPDF}
                onTransformToOrder={budget}
                printRef={printRef}
              />
            </div>
            
            <span id="budget-dialog-description" className="sr-only">
              Detalhes completos do orçamento selecionado
            </span>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ViewBudgetDialog;
