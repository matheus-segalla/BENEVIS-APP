
import React from "react";
import TimeframeSelector from "./TimeframeSelector";
import MonthSelector from "./MonthSelector";

interface DashboardHeaderProps {
  title: string;
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  setReportPeriod: (period: 'daily' | 'weekly' | 'monthly') => void;
  selectedMonth?: Date;
  onMonthChange: (month: Date | undefined) => void;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  reportPeriod,
  setReportPeriod,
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
        
        <MonthSelector
          selectedMonth={selectedMonth}
          onMonthChange={onMonthChange}
        />
      </div>
    </div>
  );
};

export default DashboardHeader;
