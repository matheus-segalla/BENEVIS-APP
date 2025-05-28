
import { useEffect, useState, useRef } from "react";
import { useData } from "@/context/DataContext";
import { useSalesData } from "./useSalesData";
import { useReceiptsData } from "./useReceiptsData";
import { useAdvancedTimePeriodData, AdvancedPeriodType } from "./useAdvancedTimePeriodData";
import { useSellerPerformance } from "./useSellerPerformance";
import { useSellerCombinedPerformance } from "./useSellerCombinedPerformance";
import { useTotalMetrics } from "./useTotalMetrics";
import { useProductMetrics } from "./useProductMetrics";
import { useCustomerMetrics } from "./useCustomerMetrics";
import { useAccountsPage } from "@/hooks/accounts/useAccountsPage";
import { addMonths, subMonths } from "date-fns";

export const useDashboardAdvanced = () => {
  const { products, customers, accounts, orders, loadOrders } = useData();
  const { sales, isLoading: isLoadingSales } = useSalesData();
  const { receipts, isLoading: isLoadingReceipts } = useReceiptsData();
  const { accounts: accountsPageData } = useAccountsPage();
  const isLoading = isLoadingSales || isLoadingReceipts;
  const ordersLoadedRef = useRef(false);
  
  // Estados para controle de período
  const [periodType, setPeriodType] = useState<AdvancedPeriodType>('current');
  const [specificMonth, setSpecificMonth] = useState<Date>(new Date());
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [showComparison, setShowComparison] = useState(false);

  // Load orders only once when dashboard is opened
  useEffect(() => {
    if (!ordersLoadedRef.current && orders.length === 0) {
      ordersLoadedRef.current = true;
      loadOrders();
    }
  }, [loadOrders, orders.length]);

  // Calculate total outstanding balance using real accounts data
  const totalOutstanding = accountsPageData.reduce((total, accountWithCustomer) => {
    return total + (accountWithCustomer.balance || 0);
  }, 0);

  // Calculate overdue accounts from real accounts data
  const overdueAccounts = accountsPageData.filter(accountWithCustomer => 
    accountWithCustomer.balance > 0
  );

  // Get advanced time period data
  const periodData = useAdvancedTimePeriodData(sales, orders, receipts, {
    periodType,
    specificMonth,
    timeframe,
    showComparison
  });

  const sellerChartData = useSellerPerformance(periodData.filteredSales);
  const sellerCombinedChartData = useSellerCombinedPerformance(
    periodData.filteredSales, 
    periodData.filteredOrders, 
    periodData.filteredReceipts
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

  // Funções para navegação de período
  const handlePreviousPeriod = () => {
    if (periodType === 'specific-month') {
      setSpecificMonth(prev => subMonths(prev, 1));
    }
  };

  const handleNextPeriod = () => {
    if (periodType === 'specific-month') {
      setSpecificMonth(prev => addMonths(prev, 1));
    }
  };

  return {
    // Dados básicos
    products,
    customers,
    accounts,
    orders,
    sales,
    receipts,
    isLoading,
    totalOutstanding,
    overdueAccounts,
    
    // Métricas totais (para compatibilidade)
    totalSales,
    totalOrders,
    totalReceipts,
    combinedTotal,
    
    // Dados de período avançado
    periodData,
    sellerChartData,
    sellerCombinedChartData,
    
    // Produtos e clientes
    topProducts,
    lowStockProducts,
    productsByCategory,
    topCustomers,
    
    // Controles de período
    periodType,
    setPeriodType,
    specificMonth,
    setSpecificMonth,
    timeframe,
    setTimeframe,
    showComparison,
    setShowComparison,
    handlePreviousPeriod,
    handleNextPeriod,
    
    // Data atual
    currentDate: new Date()
  };
};
