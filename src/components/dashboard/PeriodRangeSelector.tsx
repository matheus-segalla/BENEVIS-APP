
import React, { useMemo, useCallback } from "react";
import { DateSelector } from "@/components/shared/DateSelector";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { CalendarDays } from "lucide-react";

export type PeriodMode = 'current' | 'custom' | 'monthly';

interface PeriodRangeSelectorProps {
  mode: PeriodMode;
  onModeChange: (mode: PeriodMode) => void;
  startDate?: Date;
  endDate?: Date;
  onStartDateChange: (date: Date | undefined) => void;
  onEndDateChange: (date: Date | undefined) => void;
  selectedMonth?: Date;
  onMonthChange?: (month: Date | undefined) => void;
  className?: string;
}

const PeriodRangeSelector: React.FC<PeriodRangeSelectorProps> = ({
  mode,
  onModeChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  selectedMonth,
  onMonthChange,
  className
}) => {
  const handleQuickSelect = useCallback((days: number) => {
    const today = new Date();
    const pastDate = new Date();
    pastDate.setDate(today.getDate() - days);
    
    onStartDateChange(pastDate);
    onEndDateChange(today);
    onModeChange('custom');
  }, [onStartDateChange, onEndDateChange, onModeChange]);

  const handleMonthSelect = useCallback((monthsBack: number) => {
    const date = new Date();
    date.setMonth(date.getMonth() - monthsBack);
    date.setDate(1); // Primeiro dia do mês
    onMonthChange?.(date);
    onModeChange('monthly');
  }, [onMonthChange, onModeChange]);

  const clearPeriod = useCallback(() => {
    onStartDateChange(undefined);
    onEndDateChange(undefined);
    onMonthChange?.(undefined);
    onModeChange('current');
  }, [onStartDateChange, onEndDateChange, onMonthChange, onModeChange]);

  const isDateRangeInvalid = useMemo(() => {
    return startDate && endDate && startDate > endDate;
  }, [startDate, endDate]);

  const monthSelectButtons = useMemo(() => [
    { monthsBack: 0, label: "Este mês" },
    { monthsBack: 1, label: "Mês passado" },
    { monthsBack: 2, label: "Há 2 meses" },
    { monthsBack: 3, label: "Há 3 meses" }
  ], []);

  const quickSelectButtons = useMemo(() => [
    { days: 7, label: "Últimos 7 dias" },
    { days: 30, label: "Últimos 30 dias" },
    { days: 90, label: "Últimos 90 dias" }
  ], []);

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
            <SelectItem value="monthly">Visualização Mensal</SelectItem>
          </SelectContent>
        </Select>

        {(mode === 'custom' || mode === 'monthly') && (
          <Button variant="ghost" size="sm" onClick={clearPeriod}>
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
            {quickSelectButtons.map(({ days, label }) => (
              <Button 
                key={days}
                variant="outline" 
                size="sm" 
                onClick={() => handleQuickSelect(days)}
              >
                {label}
              </Button>
            ))}
          </div>

          {isDateRangeInvalid && (
            <p className="text-sm text-red-500">
              A data inicial deve ser anterior à data final
            </p>
          )}
        </div>
      )}

      {mode === 'monthly' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <DateSelector
              date={selectedMonth}
              onDateChange={onMonthChange}
              label="Selecionar mês"
              className="flex-1"
            />
            <Button 
              variant="outline"
              onClick={() => onMonthChange?.(undefined)}
              className="flex-1"
            >
              Todos os Meses
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {monthSelectButtons.map(({ monthsBack, label }) => (
              <Button 
                key={monthsBack}
                variant="outline" 
                size="sm" 
                onClick={() => handleMonthSelect(monthsBack)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PeriodRangeSelector;
