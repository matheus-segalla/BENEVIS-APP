
import React from "react";
import TimeframeSelector from "./TimeframeSelector";

interface DashboardHeaderProps {
  title: string;
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  setReportPeriod: (period: 'daily' | 'weekly' | 'monthly') => void;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  reportPeriod,
  setReportPeriod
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
      </div>
    </div>
  );
};

export default DashboardHeader;
