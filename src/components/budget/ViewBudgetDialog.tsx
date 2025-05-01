
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Budget } from "@/types/budget";
import BudgetDetails from "./BudgetDetails";

interface ViewBudgetDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  budget?: Budget;
}

const ViewBudgetDialog: React.FC<ViewBudgetDialogProps> = ({ 
  isOpen, 
  onOpenChange, 
  budget 
}) => {
  if (!budget) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>Visualizar Orçamento</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-auto">
          <BudgetDetails budget={budget} onClose={() => onOpenChange(false)} />
        </div>
        
        <div className="flex justify-end pt-4 border-t mt-4 bg-white">
          <Button
            variant="outline"
            onClick={() => window.print()}
            className="mr-2"
          >
            Exportar PDF
          </Button>
          <Button onClick={() => onOpenChange(false)}>Fechar</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ViewBudgetDialog;
