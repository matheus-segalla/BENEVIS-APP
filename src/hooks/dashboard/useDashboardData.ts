
import { useEffect } from "react";
import { useData } from "@/context/DataContext";
import { useSalesData } from "./useSalesData";
import { useTimePeriodData } from "./useTimePeriodData";
import { useSellerPerformance } from "./useSellerPerformance";
import { useReportPeriod } from "./useReportPeriod";
import { useTotalMetrics } from "./useTotalMetrics";

export const useDashboardData = () => {
  const { products, customers, accounts, orders, loadOrders } = useData();
  const { sales, isLoading } = useSalesData();
  
  // Calculate total outstanding balance
  const totalOutstanding = accounts.reduce((total, account) => total + account.balance, 0);

  // Ensure orders are loaded when dashboard is opened
  useEffect(() => {
    loadOrders();
  }, []);

  // Get time period filtered data
  const {
    dailySalesMetrics,
    weeklySalesMetrics,
    monthlySalesMetrics,
    dailyOrderMetrics,
    weeklyOrderMetrics,
    monthlyOrderMetrics
  } = useTimePeriodData(sales, orders);

  // Get seller performance data
  const sellerChartData = useSellerPerformance(sales);

  // Get report data based on selected period
  const { reportPeriod, setReportPeriod, reportData } = useReportPeriod(
    dailySalesMetrics,
    dailyOrderMetrics,
    weeklySalesMetrics,
    weeklyOrderMetrics,
    monthlySalesMetrics,
    monthlyOrderMetrics
  );

  // Get total metrics
  const { totalSales, totalOrders, combinedTotal } = useTotalMetrics(sales, orders);

  return {
    reportPeriod,
    setReportPeriod,
    products,
    customers,
    accounts,
    orders,
    sales,
    isLoading,
    totalOutstanding,
    totalSales,
    totalOrders,
    combinedTotal,
    dailyMetrics: dailySalesMetrics,
    weeklyMetrics: weeklySalesMetrics,
    monthlyMetrics: monthlySalesMetrics,
    dailyOrderMetrics,
    weeklyOrderMetrics,
    monthlyOrderMetrics,
    sellerChartData,
    reportData
  };
};
