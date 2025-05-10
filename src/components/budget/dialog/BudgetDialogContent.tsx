
import React from "react";
import BudgetForm from "../BudgetForm";
import type { Budget } from "@/types/budget";

type BudgetDialogContentProps = {
  budget?: Budget;
  onSubmitSuccess?: () => void;
  setFormDirty: (dirty: boolean) => void;
  isProcessingAction: boolean;
  isManualClient: boolean;
  setIsManualClient: (isManual: boolean) => void;
  onTotalChange: (total: number) => void;
};

const BudgetDialogContent: React.FC<BudgetDialogContentProps> = ({
  budget,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  isManualClient,
  setIsManualClient,
  onTotalChange
}) => {
  return (
    <div className="flex-1 overflow-auto px-6 pb-6">
      <BudgetForm
        budget={budget}
        onSubmitSuccess={onSubmitSuccess}
        setFormDirty={setFormDirty}
        isProcessingAction={isProcessingAction}
        isManualClient={isManualClient}
        setIsManualClient={setIsManualClient}
        hideSubmitButtons={true}
        onTotalChange={onTotalChange}
      />
    </div>
  );
};

export default BudgetDialogContent;
