
import React from "react";
import BudgetActionButtons from "../BudgetActionButtons";
import type { Budget } from "@/types/budget";

type BudgetDialogFooterProps = {
  total: number;
  budget?: Budget;
  isProcessingAction: boolean;
  onTransformToOrder?: () => void;
};

const BudgetDialogFooter: React.FC<BudgetDialogFooterProps> = ({
  total,
  budget,
  isProcessingAction,
  onTransformToOrder,
}) => {
  return (
    <div className="border-t border-budget-300 bg-gradient-to-r from-gray-50 to-budget-50 p-6 flex-shrink-0 shadow-inner">
      <div className="flex justify-between items-center">
        <div className="text-lg font-semibold text-budget-800">
          Total: R$ {total.toFixed(2)}
        </div>
        <BudgetActionButtons 
          isSubmitting={isProcessingAction} 
          isEditing={!!budget} 
          budget={budget}
          onTransformToOrder={onTransformToOrder}
        />
      </div>
    </div>
  );
};

export default BudgetDialogFooter;
