
import React from 'react';
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type OrderHistoryToggleProps = {
  activePeriod: 'today' | 'recent' | 'all';
  onPeriodChange: (period: 'today' | 'recent' | 'all') => void;
};

export default function OrderHistoryToggle({ activePeriod, onPeriodChange }: OrderHistoryToggleProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-4">
      <span className="text-sm font-medium">Mostrar pedidos:</span>
      <Tabs value={activePeriod} onValueChange={(value) => onPeriodChange(value as 'today' | 'recent' | 'all')} className="w-full sm:w-auto">
        <TabsList>
          <TabsTrigger value="today">Do dia</TabsTrigger>
          <TabsTrigger value="recent">Últimos 3 dias</TabsTrigger>
          <TabsTrigger value="all">Histórico completo</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
