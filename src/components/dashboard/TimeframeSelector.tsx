
import React from "react";
import { Button } from "@/components/ui/button";

interface TimeframeSelectorProps {
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  setReportPeriod: (period: 'daily' | 'weekly' | 'monthly') => void;
}

const TimeframeSelector: React.FC<TimeframeSelectorProps> = ({ 
  reportPeriod, 
  setReportPeriod 
}) => {
  return (
    <div className="flex gap-1">
      <Button 
        onClick={() => setReportPeriod('daily')} 
        variant={reportPeriod === 'daily' ? 'default' : 'outline'}
        size="sm"
      >
        Diário
      </Button>
      <Button 
        onClick={() => setReportPeriod('weekly')} 
        variant={reportPeriod === 'weekly' ? 'default' : 'outline'}
        size="sm"
      >
        Semanal
      </Button>
      <Button 
        onClick={() => setReportPeriod('monthly')} 
        variant={reportPeriod === 'monthly' ? 'default' : 'outline'}
        size="sm"
      >
        Mensal
      </Button>
    </div>
  );
};

export default TimeframeSelector;
