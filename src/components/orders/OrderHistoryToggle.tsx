
import React from 'react';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type OrderHistoryToggleProps = {
  activePeriod: 'today' | 'recent' | 'all';
  onPeriodChange: (period: 'today' | 'recent' | 'all') => void;
};

export default function OrderHistoryToggle({ activePeriod, onPeriodChange }: OrderHistoryToggleProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
      <span className="text-base font-medium">Mostrar pedidos:</span>
      <Tabs value={activePeriod} onValueChange={(value) => onPeriodChange(value as 'today' | 'recent' | 'all')} className="w-full sm:w-auto">
        <TabsList className="w-full">
          <TabsTrigger value="today" className="flex-1">Do dia</TabsTrigger>
          <TabsTrigger value="recent" className="flex-1">Últimos 3 dias</TabsTrigger>
          <TabsTrigger value="all" className="flex-1">Histórico completo</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
