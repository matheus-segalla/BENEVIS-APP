
import React from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type ReceiptsFiltersProps = {
  activePeriod: "today" | "weekly" | "all";
  onPeriodChange: (period: "today" | "weekly" | "all") => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedDate: Date | undefined;
  onDateChange: (date: Date | undefined) => void;
};

const ReceiptsFilters: React.FC<ReceiptsFiltersProps> = ({
  activePeriod,
  onPeriodChange,
  searchTerm,
  setSearchTerm,
  selectedDate,
  onDateChange,
}) => {
  return (
    <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between p-4 bg-white rounded-lg border border-gray-100 shadow-sm">
      <div className="flex-grow flex flex-col md:flex-row gap-2">
        <Input
          placeholder="Buscar recibos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full md:w-60"
        />
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "justify-start text-left font-normal w-full md:w-auto",
                !selectedDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? (
                format(selectedDate, "dd/MM/yyyy", { locale: ptBR })
              ) : (
                "Selecionar data"
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => onDateChange(date)}
              initialFocus
              locale={ptBR}
            />
            {selectedDate && (
              <div className="p-2 border-t border-border">
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="w-full" 
                  onClick={() => onDateChange(undefined)}
                >
                  Limpar seleção
                </Button>
              </div>
            )}
          </PopoverContent>
        </Popover>
      </div>

      <div className="space-x-1 flex w-full md:w-auto">
        <Button
          variant={activePeriod === "today" ? "default" : "outline"}
          size="sm"
          className="flex-1 md:flex-auto"
          onClick={() => onPeriodChange("today")}
        >
          Hoje
        </Button>
        <Button
          variant={activePeriod === "weekly" ? "default" : "outline"}
          size="sm"
          className="flex-1 md:flex-auto"
          onClick={() => onPeriodChange("weekly")}
        >
          Semana
        </Button>
        <Button
          variant={activePeriod === "all" ? "default" : "outline"}
          size="sm"
          className="flex-1 md:flex-auto"
          onClick={() => onPeriodChange("all")}
        >
          Todos
        </Button>
      </div>
    </div>
  );
};

export default ReceiptsFilters;
