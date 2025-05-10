
import React from 'react';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type OrderHistoryToggleProps = {
  activePeriod: 'today' | 'weekly' | 'all';
  onPeriodChange: (period: 'today' | 'weekly' | 'all') => void;
};

export default function OrderHistoryToggle({ 
  activePeriod, 
  onPeriodChange 
}: OrderHistoryToggleProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
      <span className="text-base font-medium">Mostrar pedidos:</span>
      <Tabs 
        value={activePeriod} 
        onValueChange={(value) => onPeriodChange(value as 'today' | 'weekly' | 'all')} 
        className="w-full sm:w-auto"
      >
        <TabsList className="w-full">
          <TabsTrigger value="today">Do dia</TabsTrigger>
          <TabsTrigger value="weekly">Semanal</TabsTrigger>
          <TabsTrigger value="all">Todos</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
