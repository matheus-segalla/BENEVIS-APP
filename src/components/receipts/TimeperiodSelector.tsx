
import React from "react";
import { Button } from "@/components/ui/button";
import { TimePeriod } from "@/hooks/useReceiptsPage";

type TimeperiodSelectorProps = {
  currentPeriod: TimePeriod;
  onPeriodChange: (period: TimePeriod) => void;
};

const TimeperiodSelector: React.FC<TimeperiodSelectorProps> = ({
  currentPeriod,
  onPeriodChange
}) => {
  return (
    <div className="flex gap-2 mt-4">
      <Button
        onClick={() => onPeriodChange("day")}
        variant={currentPeriod === "day" ? "default" : "outline"}
        className={currentPeriod === "day" ? "bg-receipt-600 hover:bg-receipt-700" : "text-receipt-600 hover:text-receipt-700"}
      >
        Hoje
      </Button>
      <Button
        onClick={() => onPeriodChange("week")}
        variant={currentPeriod === "week" ? "default" : "outline"}
        className={currentPeriod === "week" ? "bg-receipt-600 hover:bg-receipt-700" : "text-receipt-600 hover:text-receipt-700"}
      >
        Esta Semana
      </Button>
      <Button
        onClick={() => onPeriodChange("month")}
        variant={currentPeriod === "month" ? "default" : "outline"}
        className={currentPeriod === "month" ? "bg-receipt-600 hover:bg-receipt-700" : "text-receipt-600 hover:text-receipt-700"}
      >
        Este Mês
      </Button>
      <Button
        onClick={() => onPeriodChange("all")}
        variant={currentPeriod === "all" ? "default" : "outline"}
        className={currentPeriod === "all" ? "bg-receipt-600 hover:bg-receipt-700" : "text-receipt-600 hover:text-receipt-700"}
      >
        Todos
      </Button>
    </div>
  );
};

export default TimeperiodSelector;
