
import React from "react";
import { DateSelector as BaseDateSelector } from "@/components/shared/DateSelector";

interface DashboardDateSelectorProps {
  selectedDate: Date | undefined;
  onDateChange: (date: Date | undefined) => void;
}

const DashboardDateSelector: React.FC<DashboardDateSelectorProps> = ({
  selectedDate,
  onDateChange
}) => {
  return (
    <BaseDateSelector
      date={selectedDate}
      onDateChange={onDateChange}
      label="Filtrar por data específica"
      className="min-w-[240px]"
    />
  );
};

export default DashboardDateSelector;
