
import React from "react";
import { Button } from "@/components/ui/button";
import { DateSelector } from "@/components/shared/DateSelector";
import { CalendarDays } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ConsolidatedMonthSelectorProps {
  selectedMonth?: Date;
  onMonthChange?: (month: Date | undefined) => void;
  showHistorical: boolean;
  onShowHistorical: () => void;
  onBackToCurrentMonth: () => void;
}

const ConsolidatedMonthSelector: React.FC<ConsolidatedMonthSelectorProps> = ({
  selectedMonth,
  onMonthChange,
  showHistorical,
  onShowHistorical,
  onBackToCurrentMonth
}) => {
  const handleQuickMonthSelect = (monthsBack: number) => {
    const date = new Date();
    date.setMonth(date.getMonth() - monthsBack);
    date.setDate(1);
    onMonthChange?.(date);
  };

  const handleMonthDropdownChange = (monthValue: string) => {
    const currentYear = new Date().getFullYear();
    const monthIndex = parseInt(monthValue);
    const date = new Date(currentYear, monthIndex, 1);
    onMonthChange?.(date);
  };

  const getCurrentMonthIndex = () => {
    if (!selectedMonth) return undefined;
    return selectedMonth.getMonth().toString();
  };

  const months = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-blue-600" />
          <span className="font-medium text-blue-900">Seleção de Período:</span>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Botões de período rápido */}
          <div className="flex flex-wrap gap-2">
            <Button 
              variant={!showHistorical && selectedMonth && selectedMonth.getMonth() === new Date().getMonth() ? 'default' : 'outline'}
              size="sm" 
              onClick={() => handleQuickMonthSelect(0)}
            >
              Este mês
            </Button>
            
            <Button 
              variant={showHistorical ? 'default' : 'outline'}
              size="sm" 
              onClick={onShowHistorical}
            >
              Total Histórico
            </Button>
            
            <Button 
              variant={!showHistorical && selectedMonth && selectedMonth.getMonth() === new Date().getMonth() - 1 ? 'default' : 'outline'}
              size="sm" 
              onClick={() => handleQuickMonthSelect(1)}
            >
              Mês passado
            </Button>
          </div>

          {/* Seletor de mês específico */}
          <div className="flex items-center gap-2">
            <Select value={getCurrentMonthIndex()} onValueChange={handleMonthDropdownChange}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Selecionar mês" />
              </SelectTrigger>
              <SelectContent>
                {months.map((month, index) => (
                  <SelectItem key={index} value={index.toString()}>
                    {month}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <span className="text-sm text-muted-foreground">
              {new Date().getFullYear()}
            </span>
          </div>
        </div>

        {/* Indicador do período selecionado */}
        <div className="text-sm text-blue-700">
          {showHistorical 
            ? "Exibindo dados históricos totais" 
            : selectedMonth 
              ? `Exibindo dados de ${format(selectedMonth, 'MMMM yyyy', { locale: ptBR })}`
              : "Selecione um período"
          }
        </div>
      </div>
    </div>
  );
};

export default ConsolidatedMonthSelector;
