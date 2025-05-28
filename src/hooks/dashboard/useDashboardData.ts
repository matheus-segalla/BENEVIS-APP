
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
import { useAccountsPage } from "@/hooks/accounts/useAccountsPage";
import type { Account } from "@/types/accounts";

// To fix the issue, we'll adapt our code to work with the Account type
export const useDashboardData = (specificDate?: Date) => {
  const { products, customers, accounts, orders, loadOrders } = useData();
  const { sales, isLoading: isLoadingSales } = useSalesData();
  const { receipts, isLoading: isLoadingReceipts } = useReceiptsData();
  const { accounts: accountsPageData } = useAccountsPage();
  const isLoading = isLoadingSales || isLoadingReceipts;
  const ordersLoadedRef = useRef(false);
  
  // Calculate total outstanding balance using real accounts data
  const totalOutstanding = accountsPageData.reduce((total, accountWithCustomer) => {
    return total + (accountWithCustomer.balance || 0);
  }, 0);

  // Calculate overdue accounts from real accounts data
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

  const sellerChartData = useSellerPerformance(sales);
  
  const sellerCombinedChartData = useSellerCombinedPerformance(sales, orders, receipts);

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

  const { totalSales, totalOrders, totalReceipts, combinedTotal } = useTotalMetrics(sales, orders, receipts);

  const { topProducts, lowStockProducts, productsByCategory } = useProductMetrics(products, orders);

  const adaptedAccounts = accounts.map(account => ({
    ...account,
    customerId: account.customer_id,
    items: [],
    payments: []
  }));

  const { topCustomers } = useCustomerMetrics(customers, adaptedAccounts as any, orders);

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
