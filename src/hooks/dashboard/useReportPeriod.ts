
import { useState, useMemo } from "react";

type PeriodType = 'daily' | 'weekly' | 'monthly';

export const useReportPeriod = (
  dailySalesMetrics: { count: number; value: number },
  dailyOrderMetrics: { count: number; value: number },
  weeklySalesMetrics: { count: number; value: number },
  weeklyOrderMetrics: { count: number; value: number },
  monthlySalesMetrics: { count: number; value: number },
  monthlyOrderMetrics: { count: number; value: number }
) => {
  const [reportPeriod, setReportPeriod] = useState<PeriodType>('daily');

  // Get time-based report data
  const reportData = useMemo(() => {
    switch (reportPeriod) {
      case 'daily':
        return { 
          sales: dailySalesMetrics, 
          orders: dailyOrderMetrics, 
          combined: dailySalesMetrics.value + dailyOrderMetrics.value,
          period: 'Hoje'
        };
      case 'weekly':
        return { 
          sales: weeklySalesMetrics, 
          orders: weeklyOrderMetrics, 
          combined: weeklySalesMetrics.value + weeklyOrderMetrics.value,
          period: 'Esta semana' 
        };
      case 'monthly':
        return { 
          sales: monthlySalesMetrics, 
          orders: monthlyOrderMetrics, 
          combined: monthlySalesMetrics.value + monthlyOrderMetrics.value,
          period: 'Este mês' 
        };
      default:
        return { 
          sales: dailySalesMetrics, 
          orders: dailyOrderMetrics, 
          combined: dailySalesMetrics.value + dailyOrderMetrics.value,
          period: 'Hoje' 
        };
    }
  }, [reportPeriod, dailySalesMetrics, dailyOrderMetrics, weeklySalesMetrics, weeklyOrderMetrics, monthlySalesMetrics, monthlyOrderMetrics]);

  return {
    reportPeriod,
    setReportPeriod,
    reportData
  };
};
