
import React from "react";
import TimeframeSelector from "./TimeframeSelector";
import PeriodRangeSelector, { PeriodMode } from "./PeriodRangeSelector";
import { Button } from "@/components/ui/button";
import { DateSelector } from "@/components/shared/DateSelector";
import { CalendarDays } from "lucide-react";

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
  const handleQuickMonthSelect = (monthsBack: number) => {
    const date = new Date();
    date.setMonth(date.getMonth() - monthsBack);
    date.setDate(1); // Primeiro dia do mês
    onMonthChange?.(date);
  };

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

// Exportar também o componente de seleção de mês como um componente separado
export const MonthSelectionSection: React.FC<{
  selectedMonth?: Date;
  onMonthChange?: (month: Date | undefined) => void;
}> = ({ selectedMonth, onMonthChange }) => {
  const handleQuickMonthSelect = (monthsBack: number) => {
    const date = new Date();
    date.setMonth(date.getMonth() - monthsBack);
    date.setDate(1); // Primeiro dia do mês
    onMonthChange?.(date);
  };

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-blue-600" />
          <span className="font-medium text-blue-900">Visualização por Vendedor:</span>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <DateSelector
            date={selectedMonth}
            onDateChange={onMonthChange}
            label=""
            className="w-40"
          />
          
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleQuickMonthSelect(0)}
          >
            Este mês
          </Button>
          
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleQuickMonthSelect(1)}
          >
            Mês passado
          </Button>
          
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => handleQuickMonthSelect(2)}
          >
            Há 2 meses
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DashboardHeader;
