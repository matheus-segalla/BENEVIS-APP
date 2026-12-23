
import { useEffect, useState, useRef } from "react";
import { useData } from "@/context/DataContext";
import { useSalesData } from "./useSalesData";
import { useReceiptsData } from "./useReceiptsData";
import { useTimePeriodData } from "./useTimePeriodData";
import { usePeriodRangeData, PeriodRangeConfig } from "./usePeriodRangeData";
import { useSellerPerformance } from "./useSellerPerformance";
import { useSellerCombinedPerformance } from "./useSellerCombinedPerformance";
import { useReportPeriod } from "./useReportPeriod";
import { useTotalMetrics } from "./useTotalMetrics";
import { useProductMetrics } from "./useProductMetrics";
import { useCustomerMetrics } from "./useCustomerMetrics";
import { useAccountsPage } from "@/hooks/accounts/useAccountsPage";
import type { Account } from "@/types/accounts";

export const useDashboardData = (specificDate?: Date, periodConfig?: PeriodRangeConfig) => {
  const { products, customers, orders, loadOrders } = useData();
  const { sales, isLoading: isLoadingSales } = useSalesData();
  const { receipts, isLoading: isLoadingReceipts } = useReceiptsData();
  const { allAccounts: accountsPageData } = useAccountsPage();
  const isLoading = isLoadingSales || isLoadingReceipts;
  const ordersLoadedRef = useRef(false);
  
  // Calculate total outstanding balance using ALL real accounts (not just page 1)
  const totalOutstanding = accountsPageData.reduce((total, accountWithCustomer) => {
    return total + (accountWithCustomer.balance || 0);
  }, 0);

  // Calculate overdue accounts from ALL real accounts data
  const overdueAccounts = accountsPageData.filter(accountWithCustomer => 
    accountWithCustomer.balance > 0
  );

  // Load orders only once when dashboard is opened
  useEffect(() => {
    if (!ordersLoadedRef.current && orders.length === 0) {
      ordersLoadedRef.current = true;
      loadOrders();
    }
  }, [loadOrders, orders.length]);

  // Use period range data if custom period is configured
  const periodRangeData = usePeriodRangeData(
    sales, 
    orders, 
    receipts, 
    periodConfig || { mode: 'current' },
    specificDate
  );

  // Get time period filtered data (for current period mode)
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
  } = useTimePeriodData(
    periodRangeData.filteredData.sales, 
    periodRangeData.filteredData.orders, 
    periodRangeData.filteredData.receipts, 
    specificDate
  );

  const sellerChartData = useSellerPerformance(periodRangeData.filteredData.sales);
  
  const sellerCombinedChartData = useSellerCombinedPerformance(
    periodRangeData.filteredData.sales, 
    periodRangeData.filteredData.orders, 
    periodRangeData.filteredData.receipts
  );

  // Para período personalizado, usar métricas diretas
  const customMetrics = periodRangeData.isCustomPeriod ? periodRangeData.metrics : null;

  const { reportPeriod, setReportPeriod, reportData } = useReportPeriod(
    customMetrics?.sales || dailySalesMetrics,
    customMetrics?.orders || dailyOrderMetrics,
    customMetrics?.receipts || dailyReceiptMetrics,
    customMetrics?.sales || weeklySalesMetrics,
    customMetrics?.orders || weeklyOrderMetrics,
    customMetrics?.receipts || weeklyReceiptMetrics,
    customMetrics?.sales || monthlySalesMetrics,
    customMetrics?.orders || monthlyOrderMetrics,
    customMetrics?.receipts || monthlyReceiptMetrics
  );

  const { totalSales, totalOrders, totalReceipts, combinedTotal } = useTotalMetrics(
    periodRangeData.filteredData.sales, 
    periodRangeData.filteredData.orders, 
    periodRangeData.filteredData.receipts
  );

  const { topProducts, lowStockProducts, productsByCategory } = useProductMetrics(products, periodRangeData.filteredData.orders);

  const adaptedAccounts = accountsPageData.map(account => ({
    ...account,
    customerId: account.customer_id,
    items: [],
    payments: []
  }));

  const { topCustomers } = useCustomerMetrics(customers, adaptedAccounts, periodRangeData.filteredData.orders);

  return {
    reportPeriod,
    setReportPeriod,
    products,
    customers,
    accounts: accountsPageData,
    orders: periodRangeData.filteredData.orders,
    sales: periodRangeData.filteredData.sales,
    receipts: periodRangeData.filteredData.receipts,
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
    reportData: customMetrics ? {
      sales: customMetrics.sales,
      orders: customMetrics.orders,
      receipts: customMetrics.receipts,
      combined: customMetrics.sales.value + customMetrics.orders.value + customMetrics.receipts.value
    } : reportData,
    topProducts,
    lowStockProducts,
    productsByCategory,
    topCustomers,
    overdueAccounts,
    currentDate: now,
    isCustomPeriod: periodRangeData.isCustomPeriod,
    hasValidRange: periodRangeData.hasValidRange
  };
};
