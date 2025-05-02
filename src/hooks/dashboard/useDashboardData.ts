
import { useState, useEffect } from "react";
import { format, startOfDay, startOfWeek, startOfMonth, isAfter, isSameDay } from "date-fns";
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
  const { products, customers, accounts, orders, loadOrders } = useData();
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [reportPeriod, setReportPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  
  // Calculate total outstanding balance
  const totalOutstanding = accounts.reduce((total, account) => total + account.balance, 0);

  // Ensure orders are loaded when dashboard is opened
  useEffect(() => {
    loadOrders();
  }, []);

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
  // Usar o fuso horário do Brasil (UTC-3)
  const now = new Date();
  // Início do dia atual (00:00:00) no fuso horário local
  const dayStart = startOfDay(now);
  // Início da semana (domingo) no fuso horário local
  const weekStart = startOfWeek(now, { locale: ptBR });
  // Início do mês no fuso horário local
  const monthStart = startOfMonth(now);

  // Filter sales by time periods using date comparison instead of 24-hour window
  const dailySales = sales.filter(sale => {
    const saleDate = new Date(sale.created_at);
    // Verificar se a venda é do dia atual (mesma data)
    return isSameDay(saleDate, now);
  });
  
  const weeklySales = sales.filter(sale => {
    const saleDate = new Date(sale.created_at);
    // Verificar se a venda é posterior ao início da semana atual
    return isAfter(saleDate, weekStart) || isSameDay(saleDate, weekStart);
  });
  
  const monthlySales = sales.filter(sale => {
    const saleDate = new Date(sale.created_at);
    // Verificar se a venda é posterior ao início do mês atual
    return isAfter(saleDate, monthStart) || isSameDay(saleDate, monthStart);
  });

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
  const dailyOrders = orders.filter(order => {
    const orderDate = new Date(order.order_date);
    // Verificar se o pedido é do dia atual (mesma data)
    return isSameDay(orderDate, now);
  });
  
  const weeklyOrders = orders.filter(order => {
    const orderDate = new Date(order.order_date);
    // Verificar se o pedido é posterior ao início da semana atual
    return isAfter(orderDate, weekStart) || isSameDay(orderDate, weekStart);
  });
  
  const monthlyOrders = orders.filter(order => {
    const orderDate = new Date(order.order_date);
    // Verificar se o pedido é posterior ao início do mês atual
    return isAfter(orderDate, monthStart) || isSameDay(orderDate, monthStart);
  });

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
