
import { useEffect, useState, useRef } from "react";
import { useData } from "@/context/DataContext";
import { useSalesData } from "./useSalesData";
import { useReceiptsData } from "./useReceiptsData";
import { useTimePeriodData } from "./useTimePeriodData";
import { useSellerPerformance } from "./useSellerPerformance";
import { useSellerCombinedPerformance } from "./useSellerCombinedPerformance";
import { useReportPeriod } from "./useReportPeriod";
import { useTotalMetrics } from "./useTotalMetrics";
import { useProductMetrics } from "./useProductMetrics";
import { useCustomerMetrics } from "./useCustomerMetrics";
import type { Account } from "@/types/accounts";

// To fix the issue, we'll adapt our code to work with the Account type
export const useDashboardData = (specificDate?: Date) => {
  const { products, customers, accounts, orders, loadOrders } = useData();
  const { sales, isLoading: isLoadingSales } = useSalesData();
  const { receipts, isLoading: isLoadingReceipts } = useReceiptsData();
  const isLoading = isLoadingSales || isLoadingReceipts;
  const ordersLoadedRef = useRef(false);
  
  // Calculate total outstanding balance
  const totalOutstanding = accounts.reduce((total, account) => total + account.balance, 0);

  // Load orders only once when dashboard is opened
  useEffect(() => {
    if (!ordersLoadedRef.current && orders.length === 0) {
      ordersLoadedRef.current = true;
      loadOrders();
    }
  }, [loadOrders, orders.length]);

  // Get time period filtered data
  const {
    dailySalesMetrics,
    weeklySalesMetrics,
    monthlySalesMetrics,
    dailyOrderMetrics,
    weeklyOrderMetrics,
    monthlyOrderMetrics,
    dailyReceiptMetrics,
    weeklyReceiptMetrics,
    monthlyReceiptMetrics,
    now
  } = useTimePeriodData(sales, orders, receipts, specificDate);

  // Get seller performance data
  const sellerChartData = useSellerPerformance(sales);
  
  // Get combined seller performance data
  const sellerCombinedChartData = useSellerCombinedPerformance(sales, orders, receipts);

  // Get report data based on selected period
  const { reportPeriod, setReportPeriod, reportData } = useReportPeriod(
    dailySalesMetrics,
    dailyOrderMetrics,
    dailyReceiptMetrics,
    weeklySalesMetrics,
    weeklyOrderMetrics,
    weeklyReceiptMetrics,
    monthlySalesMetrics,
    monthlyOrderMetrics,
    monthlyReceiptMetrics
  );

  // Get total metrics
  const { totalSales, totalOrders, totalReceipts, combinedTotal } = useTotalMetrics(sales, orders, receipts);

  // Get product metrics
  const { topProducts, lowStockProducts, productsByCategory } = useProductMetrics(products, orders);

  // Get customer metrics
  // We need to adapt useCustomerMetrics to work with the Account type instead of CustomerAccount
  const adaptedAccounts = accounts.map(account => ({
    ...account,
    customerId: account.customer_id, // Map customer_id to customerId
    items: [], // Provide empty arrays for items and payments
    payments: []
  }));

  const { topCustomers, overdueAccounts } = useCustomerMetrics(customers, adaptedAccounts as any, orders);

  return {
    reportPeriod,
    setReportPeriod,
    products,
    customers,
    accounts,
    orders,
    sales,
    receipts,
    isLoading,
    totalOutstanding,
    totalSales,
    totalOrders,
    totalReceipts,
    combinedTotal,
    dailyMetrics: dailySalesMetrics,
    weeklyMetrics: weeklySalesMetrics,
    monthlyMetrics: monthlySalesMetrics,
    dailyOrderMetrics,
    weeklyOrderMetrics,
    monthlyOrderMetrics,
    dailyReceiptMetrics,
    weeklyReceiptMetrics,
    monthlyReceiptMetrics,
    sellerChartData,
    sellerCombinedChartData,
    reportData,
    topProducts,
    lowStockProducts,
    productsByCategory,
    topCustomers,
    overdueAccounts,
    currentDate: now
  };
};
