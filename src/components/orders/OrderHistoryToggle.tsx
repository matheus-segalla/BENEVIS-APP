
import React from 'react';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type OrderHistoryToggleProps = {
  activePeriod: 'today' | 'recent' | 'all';
  onPeriodChange: (period: 'today' | 'recent' | 'all') => void;
};

export default function OrderHistoryToggle({ 
  activePeriod, 
  onPeriodChange 
}: OrderHistoryToggleProps) {
  // Certifique-se de chamar onPeriodChange com o valor correto
  const handlePeriodChange = (value: string) => {
    onPeriodChange(value as 'today' | 'recent' | 'all');
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
      <span className="text-base font-medium">Mostrar pedidos:</span>
      <Tabs 
        value={activePeriod} 
        onValueChange={handlePeriodChange} 
        className="w-full sm:w-auto"
      >
        <TabsList className="w-full">
          <TabsTrigger value="today">Do dia</TabsTrigger>
          <TabsTrigger value="recent">Últimos 3 dias</TabsTrigger>
          <TabsTrigger value="all">Histórico completo</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
