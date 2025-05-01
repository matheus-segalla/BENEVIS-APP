
import { useState, useEffect } from "react";
import { format, subDays, startOfWeek, startOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useData } from "@/context/DataContext";
import { supabase } from "@/integrations/supabase/client";

type Sale = {
  id: string;
  seller: string;
  amount: number;
  created_at: string;
};

export const useDashboardData = () => {
  const { products, customers, accounts, orders } = useData();
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [reportPeriod, setReportPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  
  // Calculate total outstanding balance
  const totalOutstanding = accounts.reduce((total, account) => total + account.balance, 0);

  // Fetch sales data
  useEffect(() => {
    const fetchSales = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from("sales")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) throw error;
        setSales(data || []);
      } catch (error) {
        console.error("Error fetching sales:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSales();
  }, []);

  // Calculate metrics
  const now = new Date();
  const dayStart = subDays(now, 1);
  const weekStart = startOfWeek(now, { locale: ptBR });
  const monthStart = startOfMonth(now);

  // Filter sales by time periods
  const dailySales = sales.filter(sale => 
    new Date(sale.created_at) >= dayStart
  );
  
  const weeklySales = sales.filter(sale => 
    new Date(sale.created_at) >= weekStart
  );
  
  const monthlySales = sales.filter(sale => 
    new Date(sale.created_at) >= monthStart
  );

  // Calculate totals
  const totalSales = {
    count: sales.length,
    value: sales.reduce((sum, sale) => sum + sale.amount, 0)
  };

  const dailyMetrics = {
    count: dailySales.length,
    value: dailySales.reduce((sum, sale) => sum + sale.amount, 0)
  };

  const weeklyMetrics = {
    count: weeklySales.length,
    value: weeklySales.reduce((sum, sale) => sum + sale.amount, 0)
  };

  const monthlyMetrics = {
    count: monthlySales.length,
    value: monthlySales.reduce((sum, sale) => sum + sale.amount, 0)
  };
  
  // Calculate totals for orders based on date periods
  const dailyOrders = orders.filter(order => 
    new Date(order.order_date) >= dayStart
  );
  
  const weeklyOrders = orders.filter(order => 
    new Date(order.order_date) >= weekStart
  );
  
  const monthlyOrders = orders.filter(order => 
    new Date(order.order_date) >= monthStart
  );

  const dailyOrderMetrics = {
    count: dailyOrders.length,
    value: dailyOrders.reduce((sum, order) => sum + order.total, 0)
  };

  const weeklyOrderMetrics = {
    count: weeklyOrders.length,
    value: weeklyOrders.reduce((sum, order) => sum + order.total, 0)
  };

  const monthlyOrderMetrics = {
    count: monthlyOrders.length,
    value: monthlyOrders.reduce((sum, order) => sum + order.total, 0)
  };

  // Calculate combined totals
  const totalOrders = {
    count: orders.length,
    value: orders.reduce((sum, order) => sum + order.total, 0)
  };

  // Calculate combined total (sales + orders)
  const combinedTotal = totalSales.value + totalOrders.value;

  // Prepare data for seller performance chart
  const sellerPerformance = sales.reduce((acc: Record<string, number>, sale) => {
    acc[sale.seller] = (acc[sale.seller] || 0) + sale.amount;
    return acc;
  }, {});

  const sellerChartData = Object.entries(sellerPerformance).map(([seller, amount]) => ({
    seller: seller.charAt(0).toUpperCase() + seller.slice(1),
    valor: amount
  }));

  // Get time-based report data
  const getReportData = () => {
    switch (reportPeriod) {
      case 'daily':
        return { 
          sales: dailyMetrics, 
          orders: dailyOrderMetrics, 
          combined: dailyMetrics.value + dailyOrderMetrics.value,
          period: 'Hoje'
        };
      case 'weekly':
        return { 
          sales: weeklyMetrics, 
          orders: weeklyOrderMetrics, 
          combined: weeklyMetrics.value + weeklyOrderMetrics.value,
          period: 'Esta semana' 
        };
      case 'monthly':
        return { 
          sales: monthlyMetrics, 
          orders: monthlyOrderMetrics, 
          combined: monthlyMetrics.value + monthlyOrderMetrics.value,
          period: 'Este mês' 
        };
      default:
        return { 
          sales: dailyMetrics, 
          orders: dailyOrderMetrics, 
          combined: dailyMetrics.value + dailyOrderMetrics.value,
          period: 'Hoje' 
        };
    }
  };
  
  const reportData = getReportData();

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
    dailyMetrics,
    weeklyMetrics,
    monthlyMetrics,
    dailyOrderMetrics,
    weeklyOrderMetrics,
    monthlyOrderMetrics,
    sellerChartData,
    reportData
  };
};
