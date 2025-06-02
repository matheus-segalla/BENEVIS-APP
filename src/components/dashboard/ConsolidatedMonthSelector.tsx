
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
    <div className="bg-white border border-green-300 rounded-lg p-4 shadow-sm">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-green-600" />
          <span className="font-medium text-green-900">Controles do Gráfico:</span>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Botões de período rápido */}
          <div className="flex flex-wrap gap-2">
            <Button 
              variant={!showHistorical && selectedMonth && selectedMonth.getMonth() === new Date().getMonth() ? 'default' : 'outline'}
              size="sm" 
              onClick={() => handleQuickMonthSelect(0)}
              className="border-green-300 text-green-800 hover:bg-green-50"
            >
              Este mês
            </Button>
            
            <Button 
              variant={showHistorical ? 'default' : 'outline'}
              size="sm" 
              onClick={onShowHistorical}
              className="border-green-300 text-green-800 hover:bg-green-50"
            >
              Total Histórico
            </Button>
            
            <Button 
              variant={!showHistorical && selectedMonth && selectedMonth.getMonth() === new Date().getMonth() - 1 ? 'default' : 'outline'}
              size="sm" 
              onClick={() => handleQuickMonthSelect(1)}
              className="border-green-300 text-green-800 hover:bg-green-50"
            >
              Mês passado
            </Button>
          </div>

          {/* Seletor de mês específico */}
          <div className="flex items-center gap-2">
            <Select value={getCurrentMonthIndex()} onValueChange={handleMonthDropdownChange}>
              <SelectTrigger className="w-40 border-green-300">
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
            
            <span className="text-sm text-green-700">
              {new Date().getFullYear()}
            </span>
          </div>
        </div>

        {/* Indicador do período selecionado */}
        <div className="text-sm text-green-700 bg-green-50 px-3 py-2 rounded-md">
          {showHistorical 
            ? "📊 Exibindo dados históricos totais no gráfico" 
            : selectedMonth 
              ? `📈 Exibindo dados de ${format(selectedMonth, 'MMMM yyyy', { locale: ptBR })} no gráfico`
              : "Selecione um período para o gráfico"
          }
        </div>
      </div>
    </div>
  );
};

export default ConsolidatedMonthSelector;
