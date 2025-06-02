
import React from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface MonthSelectorProps {
  selectedMonth?: Date;
  onMonthChange: (month: Date | undefined) => void;
}

const MonthSelector: React.FC<MonthSelectorProps> = ({
  selectedMonth,
  onMonthChange
}) => {
  const handleMonthDropdownChange = (monthValue: string) => {
    const currentYear = new Date().getFullYear();
    const monthIndex = parseInt(monthValue);
    const date = new Date(currentYear, monthIndex, 1);
    onMonthChange(date);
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
  );
};

export default MonthSelector;
