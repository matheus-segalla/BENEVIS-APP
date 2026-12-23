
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
  selectedYear: number;
  onYearChange: (year: number) => void;
  showHistorical: boolean;
  onShowHistorical: () => void;
  onBackToCurrentMonth: () => void;
}

const ConsolidatedMonthSelector: React.FC<ConsolidatedMonthSelectorProps> = ({
  selectedMonth,
  onMonthChange,
  selectedYear,
  onYearChange,
  showHistorical,
  onShowHistorical,
  onBackToCurrentMonth
}) => {
  const handleQuickMonthSelect = (monthsBack: number) => {
    const date = new Date();
    date.setFullYear(selectedYear);
    date.setMonth(date.getMonth() - monthsBack);
    date.setDate(1);
    onMonthChange?.(date);
  };

  const handleMonthDropdownChange = (monthValue: string) => {
    const monthIndex = parseInt(monthValue);
    const date = new Date(selectedYear, monthIndex, 1);
    onMonthChange?.(date);
  };

  const handleYearChange = (yearValue: string) => {
    const year = parseInt(yearValue);
    onYearChange(year);
    
    // Se há um mês selecionado, atualizar para o mesmo mês no novo ano
    if (selectedMonth && !showHistorical) {
      const newDate = new Date(year, selectedMonth.getMonth(), 1);
      onMonthChange?.(newDate);
    }
  };

  const getCurrentMonthIndex = () => {
    if (!selectedMonth) return undefined;
    return selectedMonth.getMonth().toString();
  };

  const months = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  // Gerar lista de anos (5 anos para trás e 2 para frente do ano atual)
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 8 }, (_, i) => currentYear - 5 + i);

  const isCurrentMonth = selectedMonth && 
    selectedMonth.getMonth() === new Date().getMonth() && 
    selectedMonth.getFullYear() === new Date().getFullYear();

  const isLastMonth = selectedMonth &&
    selectedMonth.getMonth() === new Date().getMonth() - 1 &&
    selectedMonth.getFullYear() === new Date().getFullYear();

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
              variant={!showHistorical && isCurrentMonth ? 'default' : 'outline'}
              size="sm" 
              onClick={() => handleQuickMonthSelect(0)}
              className={
                !showHistorical && isCurrentMonth
                  ? "bg-green-600 text-white hover:bg-green-700 border-green-600"
                  : "border-green-300 text-green-800 hover:bg-green-50"
              }
            >
              Este mês
            </Button>
            
            <Button 
              variant={showHistorical ? 'default' : 'outline'}
              size="sm" 
              onClick={onShowHistorical}
              className={
                showHistorical
                  ? "bg-green-600 text-white hover:bg-green-700 border-green-600"
                  : "border-green-300 text-green-800 hover:bg-green-50"
              }
            >
              Total Histórico
            </Button>
            
            <Button 
              variant={!showHistorical && isLastMonth ? 'default' : 'outline'}
              size="sm" 
              onClick={() => handleQuickMonthSelect(1)}
              className={
                !showHistorical && isLastMonth
                  ? "bg-green-600 text-white hover:bg-green-700 border-green-600"
                  : "border-green-300 text-green-800 hover:bg-green-50"
              }
            >
              Mês passado
            </Button>
          </div>

          {/* Seletores de mês e ano */}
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
            
            <Select value={selectedYear.toString()} onValueChange={handleYearChange}>
              <SelectTrigger className="w-24 border-green-300">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Indicador do período selecionado */}
        <div className="text-sm text-green-700 bg-green-50 px-3 py-2 rounded-md">
          {showHistorical 
            ? "📊 Exibindo dados históricos totais no gráfico" 
            : selectedMonth 
              ? `📈 Exibindo dados de ${format(selectedMonth, 'MMMM yyyy', { locale: ptBR })} no gráfico`
              : `Selecione um período para o gráfico (Ano: ${selectedYear})`
          }
        </div>
      </div>
    </div>
  );
};

export default ConsolidatedMonthSelector;
