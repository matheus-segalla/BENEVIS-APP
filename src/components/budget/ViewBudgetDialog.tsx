
import React, { useEffect } from "react";
import {
  Dialog,
  DialogContent
} from "@/components/ui/dialog";
import BudgetDetails from "@/components/budget/BudgetDetails";
import type { Budget } from "@/types/budget";

type ViewBudgetDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  budget?: Budget;
};

export default function ViewBudgetDialog({
  isOpen,
  onOpenChange,
  budget
}: ViewBudgetDialogProps) {
  const handleClose = () => {
    onOpenChange(false);
  };
  
  // Add CSS for print styling
  useEffect(() => {
    // Import the print styles
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/src/styles/print.css';
    link.id = 'print-styles';
    
    if (!document.getElementById('print-styles')) {
      document.head.appendChild(link);
    }
    
    return () => {
      const existingLink = document.getElementById('print-styles');
      if (existingLink) {
        existingLink.remove();
      }
    };
  }, []);
  
  return (
    <Dialog 
      open={isOpen} 
      onOpenChange={onOpenChange}
    >
      <DialogContent className="max-w-4xl">
        {budget && (
          <BudgetDetails
            budget={budget}
            onClose={handleClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
