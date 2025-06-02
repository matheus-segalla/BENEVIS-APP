
import React from "react";
import TimeframeSelector from "./TimeframeSelector";
import PeriodRangeSelector, { PeriodMode } from "./PeriodRangeSelector";

interface DashboardHeaderProps {
  title: string;
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  setReportPeriod: (period: 'daily' | 'weekly' | 'monthly') => void;
  periodMode: PeriodMode;
  onPeriodModeChange: (mode: PeriodMode) => void;
  startDate?: Date;
  endDate?: Date;
  onStartDateChange: (date: Date | undefined) => void;
  onEndDateChange: (date: Date | undefined) => void;
  selectedMonth?: Date;
  onMonthChange?: (month: Date | undefined) => void;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  reportPeriod,
  setReportPeriod,
  periodMode,
  onPeriodModeChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  selectedMonth,
  onMonthChange
}) => {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">{title}</h2>
      
      <div className="flex flex-col lg:flex-row gap-6">
        <TimeframeSelector 
          reportPeriod={reportPeriod}
          setReportPeriod={setReportPeriod}
          activePeriod={reportPeriod}
          onPeriodChange={setReportPeriod}
        />
        
        <PeriodRangeSelector
          mode={periodMode}
          onModeChange={onPeriodModeChange}
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={onStartDateChange}
          onEndDateChange={onEndDateChange}
          selectedMonth={selectedMonth}
          onMonthChange={onMonthChange}
          className="flex-1"
        />
      </div>
    </div>
  );
};

export default DashboardHeader;
