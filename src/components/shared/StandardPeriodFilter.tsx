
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
    <div className={`flex flex-col sm:flex-row sm:items-center gap-3 ${className}`}>
      <span className="text-base font-medium">Período de filtro:</span>
      <Tabs 
        value={currentPeriod} 
        onValueChange={(value) => onPeriodChange(value as StandardPeriod)} 
        className="w-full sm:w-auto"
      >
        <TabsList className="w-full">
          <TabsTrigger value="day">Hoje</TabsTrigger>
          <TabsTrigger value="week">Semanal</TabsTrigger>
          <TabsTrigger value="month">Mensal</TabsTrigger>
          <TabsTrigger value="all">Todos</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
};

export default StandardPeriodFilter;
