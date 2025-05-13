
import React from "react";
import { Button } from "@/components/ui/button";
import TimeperiodSelector from "./TimeperiodSelector";
import { TimePeriod } from "@/hooks/useReceiptsPage";

interface ReceiptsPageHeaderProps {
  timePeriod: TimePeriod;
  setTimePeriod: (period: TimePeriod) => void;
  onCreateNew: () => void;
  isProcessingAction: boolean;
}

const ReceiptsPageHeader: React.FC<ReceiptsPageHeaderProps> = ({
  timePeriod,
  setTimePeriod,
  onCreateNew,
  isProcessingAction
}) => {
  return (
    <>
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-receipt-900">Recibos</h1>
        <div className="flex items-center gap-4">
          <Button
            onClick={onCreateNew}
            disabled={isProcessingAction}
            className="bg-receipt-600 hover:bg-receipt-700"
          >
            Novo Recibo
          </Button>
        </div>
      </div>

      <TimeperiodSelector
        currentPeriod={timePeriod}
        onPeriodChange={setTimePeriod}
      />
    </>
  );
};

export default ReceiptsPageHeader;
