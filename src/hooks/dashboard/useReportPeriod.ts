
import { useState, useMemo } from "react";

type PeriodType = 'daily' | 'weekly' | 'monthly';

export const useReportPeriod = (
  dailySalesMetrics: { count: number; value: number },
  dailyOrderMetrics: { count: number; value: number },
  dailyReceiptMetrics: { count: number; value: number },
  weeklySalesMetrics: { count: number; value: number },
  weeklyOrderMetrics: { count: number; value: number },
  weeklyReceiptMetrics: { count: number; value: number },
  monthlySalesMetrics: { count: number; value: number },
  monthlyOrderMetrics: { count: number; value: number },
  monthlyReceiptMetrics: { count: number; value: number }
) => {
  const [reportPeriod, setReportPeriod] = useState<PeriodType>('daily');

  // Get time-based report data
  const reportData = useMemo(() => {
    switch (reportPeriod) {
      case 'daily':
        return { 
          sales: dailySalesMetrics, 
          orders: dailyOrderMetrics,
          receipts: dailyReceiptMetrics, 
          combined: dailySalesMetrics.value + dailyOrderMetrics.value + dailyReceiptMetrics.value,
          period: 'Hoje'
        };
      case 'weekly':
        return { 
          sales: weeklySalesMetrics, 
          orders: weeklyOrderMetrics,
          receipts: weeklyReceiptMetrics, 
          combined: weeklySalesMetrics.value + weeklyOrderMetrics.value + weeklyReceiptMetrics.value,
          period: 'Esta semana' 
        };
      case 'monthly':
        return { 
          sales: monthlySalesMetrics, 
          orders: monthlyOrderMetrics,
          receipts: monthlyReceiptMetrics, 
          combined: monthlySalesMetrics.value + monthlyOrderMetrics.value + monthlyReceiptMetrics.value,
          period: 'Este mês' 
        };
      default:
        return { 
          sales: dailySalesMetrics, 
          orders: dailyOrderMetrics,
          receipts: dailyReceiptMetrics, 
          combined: dailySalesMetrics.value + dailyOrderMetrics.value + dailyReceiptMetrics.value,
          period: 'Hoje' 
        };
    }
  }, [
    reportPeriod, 
    dailySalesMetrics, dailyOrderMetrics, dailyReceiptMetrics, 
    weeklySalesMetrics, weeklyOrderMetrics, weeklyReceiptMetrics, 
    monthlySalesMetrics, monthlyOrderMetrics, monthlyReceiptMetrics
  ]);

  return {
    reportPeriod,
    setReportPeriod,
    reportData
  };
};
