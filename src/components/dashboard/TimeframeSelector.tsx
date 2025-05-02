
import React from "react";
import { Button } from "@/components/ui/button";

interface TimeframeSelectorProps {
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  setReportPeriod: (period: 'daily' | 'weekly' | 'monthly') => void;
  // Adicionando aliases para compatibilidade
  activePeriod?: 'daily' | 'weekly' | 'monthly';
  onPeriodChange?: (period: 'daily' | 'weekly' | 'monthly') => void;
}

const TimeframeSelector: React.FC<TimeframeSelectorProps> = ({ 
  reportPeriod, 
  setReportPeriod,
  activePeriod,
  onPeriodChange
}) => {
  // Usar os valores alternativos se reportPeriod e setReportPeriod não estiverem disponíveis
  const period = activePeriod || reportPeriod;
  const changePeriod = onPeriodChange || setReportPeriod;

  return (
    <div className="flex gap-1">
      <Button 
        onClick={() => changePeriod('daily')} 
        variant={period === 'daily' ? 'default' : 'outline'}
        size="sm"
      >
        Diário
      </Button>
      <Button 
        onClick={() => changePeriod('weekly')} 
        variant={period === 'weekly' ? 'default' : 'outline'}
        size="sm"
      >
        Semanal
      </Button>
      <Button 
        onClick={() => changePeriod('monthly')} 
        variant={period === 'monthly' ? 'default' : 'outline'}
        size="sm"
      >
        Mensal
      </Button>
    </div>
  );
};

export default TimeframeSelector;
