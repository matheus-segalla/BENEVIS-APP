
import { useEffect, useState, useRef, useMemo, useCallback } from "react";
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

// Cache para métricas calculadas
const metricsCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

interface CacheEntry {
  data: any;
  timestamp: number;
}

const getCacheKey = (specificDate?: Date, periodConfig?: PeriodRangeConfig) => {
  return `${specificDate?.toISOString() || 'no-date'}-${JSON.stringify(periodConfig || {})}`;
};

const getCachedData = (key: string) => {
  const entry: CacheEntry | undefined = metricsCache.get(key);
  if (entry && Date.now() - entry.timestamp < CACHE_TTL) {
    return entry.data;
  }
  return null;
};

const setCachedData = (key: string, data: any) => {
  metricsCache.set(key, { data, timestamp: Date.now() });
};

export const useOptimizedDashboardData = (specificDate?: Date, periodConfig?: PeriodRangeConfig) => {
  const { products, customers, accounts, orders, loadOrders } = useData();
  const { sales, isLoading: isLoadingSales } = useSalesData();
  const { receipts, isLoading: isLoadingReceipts } = useReceiptsData();
  const { accounts: accountsPageData } = useAccountsPage();
  
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const ordersLoadedRef = useRef(false);
  
  // Cache key para esta configuração
  const cacheKey = useMemo(() => getCacheKey(specificDate, periodConfig), [specificDate, periodConfig]);
  
  // Verificar cache primeiro
  const cachedMetrics = useMemo(() => getCachedData(cacheKey), [cacheKey]);
  
  const isLoading = isLoadingSales || isLoadingReceipts;

  // Memoizar cálculo de outstanding balance
  const totalOutstanding = useMemo(() => {
    return accountsPageData.reduce((total, accountWithCustomer) => {
      return total + (accountWithCustomer.balance || 0);
    }, 0);
  }, [accountsPageData]);

  // Memoizar cálculo de overdue accounts
  const overdueAccounts = useMemo(() => {
    return accountsPageData.filter(accountWithCustomer => 
      accountWithCustomer.balance > 0
    );
  }, [accountsPageData]);

  // Load orders only once when dashboard is opened
  useEffect(() => {
    if (!ordersLoadedRef.current && orders.length === 0) {
      ordersLoadedRef.current = true;
      loadOrders().finally(() => setIsDataLoaded(true));
    } else {
      setIsDataLoaded(true);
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

  // Memoizar dados de performance dos vendedores
  const sellerChartData = useMemo(() => {
    if (cachedMetrics?.sellerChartData) return cachedMetrics.sellerChartData;
    
    const data = useSellerPerformance(periodRangeData.filteredData.sales);
    if (isDataLoaded) {
      setCachedData(`${cacheKey}-seller`, data);
    }
    return data;
  }, [periodRangeData.filteredData.sales, cachedMetrics, cacheKey, isDataLoaded]);
  
  const sellerCombinedChartData = useMemo(() => {
    if (cachedMetrics?.sellerCombinedChartData) return cachedMetrics.sellerCombinedChartData;
    
    const data = useSellerCombinedPerformance(
      periodRangeData.filteredData.sales, 
      periodRangeData.filteredData.orders, 
      periodRangeData.filteredData.receipts
    );
    if (isDataLoaded) {
      setCachedData(`${cacheKey}-sellerCombined`, data);
    }
    return data;
  }, [periodRangeData.filteredData.sales, periodRangeData.filteredData.orders, periodRangeData.filteredData.receipts, cachedMetrics, cacheKey, isDataLoaded]);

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

  // Memoizar métricas totais
  const totalMetrics = useMemo(() => {
    if (cachedMetrics?.totalMetrics) return cachedMetrics.totalMetrics;
    
    const { totalSales, totalOrders, totalReceipts, combinedTotal } = useTotalMetrics(
      periodRangeData.filteredData.sales, 
      periodRangeData.filteredData.orders, 
      periodRangeData.filteredData.receipts
    );
    
    const metrics = { totalSales, totalOrders, totalReceipts, combinedTotal };
    if (isDataLoaded) {
      setCachedData(`${cacheKey}-total`, metrics);
    }
    return metrics;
  }, [periodRangeData.filteredData, cachedMetrics, cacheKey, isDataLoaded]);

  // Memoizar métricas de produtos
  const productMetrics = useMemo(() => {
    if (cachedMetrics?.productMetrics) return cachedMetrics.productMetrics;
    
    const { topProducts, lowStockProducts, productsByCategory } = useProductMetrics(products, periodRangeData.filteredData.orders);
    
    const metrics = { topProducts, lowStockProducts, productsByCategory };
    if (isDataLoaded) {
      setCachedData(`${cacheKey}-products`, metrics);
    }
    return metrics;
  }, [products, periodRangeData.filteredData.orders, cachedMetrics, cacheKey, isDataLoaded]);

  // Memoizar métricas de clientes
  const customerMetrics = useMemo(() => {
    if (cachedMetrics?.customerMetrics) return cachedMetrics.customerMetrics;
    
    const adaptedAccounts = accounts.map(account => ({
      ...account,
      customerId: account.customer_id,
      items: [],
      payments: []
    }));

    const { topCustomers } = useCustomerMetrics(customers, adaptedAccounts as any, periodRangeData.filteredData.orders);
    
    const metrics = { topCustomers };
    if (isDataLoaded) {
      setCachedData(`${cacheKey}-customers`, metrics);
    }
    return metrics;
  }, [customers, accounts, periodRangeData.filteredData.orders, cachedMetrics, cacheKey, isDataLoaded]);

  // Memoizar todo o retorno para evitar re-renders desnecessários
  return useMemo(() => ({
    reportPeriod,
    setReportPeriod,
    products,
    customers,
    accounts,
    orders: periodRangeData.filteredData.orders,
    sales: periodRangeData.filteredData.sales,
    receipts: periodRangeData.filteredData.receipts,
    isLoading,
    totalOutstanding,
    ...totalMetrics,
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
    ...productMetrics,
    ...customerMetrics,
    overdueAccounts,
    currentDate: now,
    isCustomPeriod: periodRangeData.isCustomPeriod,
    hasValidRange: periodRangeData.hasValidRange
  }), [
    reportPeriod, setReportPeriod, products, customers, accounts,
    periodRangeData, isLoading, totalOutstanding, totalMetrics,
    dailySalesMetrics, weeklySalesMetrics, monthlySalesMetrics,
    dailyOrderMetrics, weeklyOrderMetrics, monthlyOrderMetrics,
    dailyReceiptMetrics, weeklyReceiptMetrics, monthlyReceiptMetrics,
    sellerChartData, sellerCombinedChartData, reportData,
    customMetrics, productMetrics, customerMetrics, overdueAccounts, now
  ]);
};
