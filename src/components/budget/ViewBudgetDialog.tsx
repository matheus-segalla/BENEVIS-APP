
import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import BudgetDetails from "./BudgetDetails";
import type { Budget } from "@/types/budget";

type ViewBudgetDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  budget?: Budget;
};

const ViewBudgetDialog = ({ isOpen, onOpenChange, budget }: ViewBudgetDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-4">
        {budget && (
          <BudgetDetails 
            budget={budget} 
            onClose={() => onOpenChange(false)} 
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ViewBudgetDialog;
