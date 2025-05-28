
import { useMemo, useRef, useEffect, useCallback } from "react";
import { usePeriodRangeData, PeriodRangeConfig } from "./usePeriodRangeData";
import type { Sale } from "./useSalesData";
import type { Order } from "@/types/orders";
import type { Receipt } from "@/types/receipts";

// Hook otimizado com debounce para evitar cálculos excessivos
export const useDebouncedPeriodData = (
  sales: Sale[], 
  orders: Order[], 
  receipts: Receipt[], 
  periodConfig: PeriodRangeConfig,
  specificDate?: Date,
  debounceMs: number = 300
) => {
  const timeoutRef = useRef<NodeJS.Timeout>();
  const lastConfigRef = useRef<string>('');
  
  // Criar chave única para a configuração
  const configKey = useMemo(() => {
    return JSON.stringify({
      mode: periodConfig.mode,
      startDate: periodConfig.startDate?.toISOString(),
      endDate: periodConfig.endDate?.toISOString(),
      specificDate: specificDate?.toISOString()
    });
  }, [periodConfig, specificDate]);

  // Usar dados diretamente se a configuração não mudou
  const shouldUseDirectData = useMemo(() => {
    return configKey === lastConfigRef.current;
  }, [configKey]);

  const periodRangeData = usePeriodRangeData(
    sales, 
    orders, 
    receipts, 
    periodConfig,
    specificDate
  );

  // Atualizar referência da última configuração
  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      lastConfigRef.current = configKey;
    }, debounceMs);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [configKey, debounceMs]);

  return useMemo(() => ({
    ...periodRangeData,
    isDebouncing: !shouldUseDirectData
  }), [periodRangeData, shouldUseDirectData]);
};
