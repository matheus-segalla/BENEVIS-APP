
import React from "react";
import { Button } from "@/components/ui/button";
import { StandardPeriod } from "@/components/shared/StandardPeriodFilter";

type TimeperiodSelectorProps = {
  currentPeriod: StandardPeriod;
  onPeriodChange: (period: StandardPeriod) => void;
};

const TimeperiodSelector: React.FC<TimeperiodSelectorProps> = ({
  currentPeriod,
  onPeriodChange
}) => {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-gray-700 mb-3">Período de filtro</h3>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => onPeriodChange("day")}
          variant={currentPeriod === "day" ? "default" : "outline"}
          className={currentPeriod === "day" ? "bg-receipt-600 hover:bg-receipt-700" : "text-receipt-600 hover:text-receipt-700 hover:bg-receipt-50"}
          size="sm"
        >
          Hoje
        </Button>
        <Button
          onClick={() => onPeriodChange("week")}
          variant={currentPeriod === "week" ? "default" : "outline"}
          className={currentPeriod === "week" ? "bg-receipt-600 hover:bg-receipt-700" : "text-receipt-600 hover:text-receipt-700 hover:bg-receipt-50"}
          size="sm"
        >
          Esta Semana
        </Button>
        <Button
          onClick={() => onPeriodChange("month")}
          variant={currentPeriod === "month" ? "default" : "outline"}
          className={currentPeriod === "month" ? "bg-receipt-600 hover:bg-receipt-700" : "text-receipt-600 hover:text-receipt-700 hover:bg-receipt-50"}
          size="sm"
        >
          Este Mês
        </Button>
        <Button
          onClick={() => onPeriodChange("all")}
          variant={currentPeriod === "all" ? "default" : "outline"}
          className={currentPeriod === "all" ? "bg-receipt-600 hover:bg-receipt-700" : "text-receipt-600 hover:text-receipt-700 hover:bg-receipt-50"}
          size="sm"
        >
          Todos
        </Button>
      </div>
    </div>
  );
};

export default TimeperiodSelector;
