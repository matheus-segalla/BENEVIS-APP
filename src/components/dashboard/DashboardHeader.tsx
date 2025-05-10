
import React from "react";
import TimeframeSelector from "./TimeframeSelector";
import DashboardDateSelector from "./DateSelector";

interface DashboardHeaderProps {
  title: string;
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  setReportPeriod: (period: 'daily' | 'weekly' | 'monthly') => void;
  selectedDate?: Date;
  onDateChange: (date: Date | undefined) => void;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  reportPeriod,
  setReportPeriod,
  selectedDate,
  onDateChange
}) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <TimeframeSelector 
          reportPeriod={reportPeriod}
          setReportPeriod={setReportPeriod}
          activePeriod={reportPeriod}
          onPeriodChange={setReportPeriod}
        />
        <DashboardDateSelector
          selectedDate={selectedDate}
          onDateChange={onDateChange}
        />
      </div>
    </div>
  );
};

export default DashboardHeader;
