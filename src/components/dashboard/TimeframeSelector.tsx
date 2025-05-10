
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type TimeframeSelectorProps = {
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  setReportPeriod: (period: 'daily' | 'weekly' | 'monthly') => void;
  activePeriod: 'daily' | 'weekly' | 'monthly';
  onPeriodChange: (period: 'daily' | 'weekly' | 'monthly') => void;
};

const TimeframeSelector = ({ 
  activePeriod, 
  onPeriodChange 
}: TimeframeSelectorProps) => {
  return (
    <Tabs
      value={activePeriod}
      onValueChange={(value) => onPeriodChange(value as 'daily' | 'weekly' | 'monthly')}
      className="w-full sm:w-auto"
    >
      <TabsList>
        <TabsTrigger value="daily">Diário</TabsTrigger>
        <TabsTrigger value="weekly">Semanal</TabsTrigger>
        <TabsTrigger value="monthly">Mensal</TabsTrigger>
      </TabsList>
    </Tabs>
  );
};

export default TimeframeSelector;
