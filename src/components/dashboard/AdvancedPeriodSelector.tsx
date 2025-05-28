
import React from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { format, subMonths, addMonths, startOfMonth, endOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";

export type PeriodType = 'current' | 'last-month' | 'custom' | 'specific-month';

interface AdvancedPeriodSelectorProps {
  selectedPeriod: PeriodType;
  onPeriodChange: (period: PeriodType) => void;
  selectedMonth?: Date;
  onMonthChange: (month: Date) => void;
  onPreviousPeriod: () => void;
  onNextPeriod: () => void;
  showComparison: boolean;
  onToggleComparison: (show: boolean) => void;
}

const AdvancedPeriodSelector: React.FC<AdvancedPeriodSelectorProps> = ({
  selectedPeriod,
  onPeriodChange,
  selectedMonth,
  onMonthChange,
  onPreviousPeriod,
  onNextPeriod,
  showComparison,
  onToggleComparison
}) => {
  const currentMonth = selectedMonth || new Date();
  const monthOptions = [];
  
  // Gerar últimos 12 meses
  for (let i = 0; i < 12; i++) {
    const month = subMonths(new Date(), i);
    monthOptions.push({
      value: month.toISOString(),
      label: format(month, "MMMM yyyy", { locale: ptBR })
    });
  }

  const getPeriodLabel = () => {
    switch (selectedPeriod) {
      case 'current':
        return 'Período Atual';
      case 'last-month':
        return 'Mês Passado';
      case 'specific-month':
        return format(currentMonth, "MMMM yyyy", { locale: ptBR });
      default:
        return 'Período Atual';
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-muted/50 rounded-lg">
      <div className="flex items-center gap-2">
        <Calendar className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">Período:</span>
      </div>
      
      <div className="flex flex-wrap items-center gap-2">
        <Select value={selectedPeriod} onValueChange={(value: PeriodType) => onPeriodChange(value)}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Selecionar período" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="current">Período Atual</SelectItem>
            <SelectItem value="last-month">Mês Passado</SelectItem>
            <SelectItem value="specific-month">Mês Específico</SelectItem>
          </SelectContent>
        </Select>

        {selectedPeriod === 'specific-month' && (
          <>
            <Button variant="outline" size="sm" onClick={onPreviousPeriod}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <Select 
              value={currentMonth.toISOString()} 
              onValueChange={(value) => onMonthChange(new Date(value))}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {monthOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Button variant="outline" size="sm" onClick={onNextPeriod}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <label className="text-sm">Comparar com período anterior</label>
        <input
          type="checkbox"
          checked={showComparison}
          onChange={(e) => onToggleComparison(e.target.checked)}
          className="rounded"
        />
      </div>
    </div>
  );
};

export default AdvancedPeriodSelector;
