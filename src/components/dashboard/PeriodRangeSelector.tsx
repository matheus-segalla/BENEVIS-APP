
import React from "react";
import { DateSelector } from "@/components/shared/DateSelector";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { CalendarDays } from "lucide-react";

export type PeriodMode = 'current' | 'custom';

interface PeriodRangeSelectorProps {
  mode: PeriodMode;
  onModeChange: (mode: PeriodMode) => void;
  startDate?: Date;
  endDate?: Date;
  onStartDateChange: (date: Date | undefined) => void;
  onEndDateChange: (date: Date | undefined) => void;
  className?: string;
}

const PeriodRangeSelector: React.FC<PeriodRangeSelectorProps> = ({
  mode,
  onModeChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  className
}) => {
  const handleQuickSelect = (days: number) => {
    const today = new Date();
    const pastDate = new Date();
    pastDate.setDate(today.getDate() - days);
    
    onStartDateChange(pastDate);
    onEndDateChange(today);
    onModeChange('custom');
  };

  const clearCustomPeriod = () => {
    onStartDateChange(undefined);
    onEndDateChange(undefined);
    onModeChange('current');
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center gap-4">
        <Select value={mode} onValueChange={(value: PeriodMode) => onModeChange(value)}>
          <SelectTrigger className="w-[200px]">
            <CalendarDays className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Selecionar período" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="current">Período Atual</SelectItem>
            <SelectItem value="custom">Período Personalizado</SelectItem>
          </SelectContent>
        </Select>

        {mode === 'custom' && (
          <Button variant="ghost" size="sm" onClick={clearCustomPeriod}>
            Limpar
          </Button>
        )}
      </div>

      {mode === 'custom' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <DateSelector
              date={startDate}
              onDateChange={onStartDateChange}
              label="Data inicial"
              className="flex-1"
            />
            <DateSelector
              date={endDate}
              onDateChange={onEndDateChange}
              label="Data final"
              className="flex-1"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => handleQuickSelect(7)}>
              Últimos 7 dias
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleQuickSelect(30)}>
              Últimos 30 dias
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleQuickSelect(90)}>
              Últimos 90 dias
            </Button>
          </div>

          {startDate && endDate && startDate > endDate && (
            <p className="text-sm text-red-500">
              A data inicial deve ser anterior à data final
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default PeriodRangeSelector;
