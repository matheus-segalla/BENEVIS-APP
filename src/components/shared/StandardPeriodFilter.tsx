
import React from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type StandardPeriod = 'day' | 'week' | 'month' | 'all';

type StandardPeriodFilterProps = {
  currentPeriod: StandardPeriod;
  onPeriodChange: (period: StandardPeriod) => void;
  className?: string;
};

const StandardPeriodFilter: React.FC<StandardPeriodFilterProps> = ({
  currentPeriod,
  onPeriodChange,
  className = ""
}) => {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 ${className}`}>
      <span className="text-xs sm:text-sm font-medium text-muted-foreground">Período:</span>
      <Tabs 
        value={currentPeriod} 
        onValueChange={(value) => onPeriodChange(value as StandardPeriod)} 
        className="w-full sm:w-auto"
      >
        <TabsList className="grid grid-cols-4 w-full h-11 sm:h-10">
          <TabsTrigger value="day" className="text-xs sm:text-sm">Hoje</TabsTrigger>
          <TabsTrigger value="week" className="text-xs sm:text-sm">Semanal</TabsTrigger>
          <TabsTrigger value="month" className="text-xs sm:text-sm">Mensal</TabsTrigger>
          <TabsTrigger value="all" className="text-xs sm:text-sm">Todos</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
};

export default StandardPeriodFilter;
