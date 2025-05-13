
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
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0" aria-describedby="budget-dialog-description">
        {budget && (
          <div className="flex flex-col h-full">
            <DocumentViewHeader 
              title="Detalhes do Orçamento" 
              onClose={handleClose} 
              variant="budget"
            />
            <div className="p-6">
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
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ViewBudgetDialog;
