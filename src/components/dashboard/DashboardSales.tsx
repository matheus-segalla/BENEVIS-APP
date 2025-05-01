
import React from "react";
import StatCard from "./StatCard";
import SalesHistory from "./SalesHistory";
import SellerPerformanceChart from "./SellerPerformanceChart";
import { Calendar, DollarSign } from "lucide-react";
import { formatCurrency } from "@/lib/format";

interface DashboardSalesProps {
  totalSales: {
    count: number;
    value: number;
  };
  dailyMetrics: {
    count: number;
    value: number;
  };
  weeklyMetrics: {
    count: number;
    value: number;
  };
  monthlyMetrics: {
    count: number;
    value: number;
  };
  sales: any[];
  sellerChartData: Array<{ seller: string; valor: number }>;
}

const DashboardSales: React.FC<DashboardSalesProps> = ({
  totalSales,
  dailyMetrics,
  weeklyMetrics,
  monthlyMetrics,
  sales,
  sellerChartData
}) => {
  return (
    <>
      <div className="grid md:grid-cols-4 gap-4">
        <StatCard 
          title="Vendas (Total)"
          value={formatCurrency(totalSales.value)}
          subtitle={`${totalSales.count} vendas`}
          icon={<DollarSign className="h-4 w-4" />}
        />
        <StatCard 
          title="Vendas (Hoje)"
          value={formatCurrency(dailyMetrics.value)}
          subtitle={`${dailyMetrics.count} vendas`}
          icon={<Calendar className="h-4 w-4" />}
        />
        <StatCard 
          title="Vendas (Semana)"
          value={formatCurrency(weeklyMetrics.value)}
          subtitle={`${weeklyMetrics.count} vendas`}
          icon={<Calendar className="h-4 w-4" />}
        />
        <StatCard 
          title="Vendas (Mês)"
          value={formatCurrency(monthlyMetrics.value)}
          subtitle={`${monthlyMetrics.count} vendas`}
          icon={<Calendar className="h-4 w-4" />}
        />
      </div>

      <SellerPerformanceChart sellerChartData={sellerChartData} />
      <SalesHistory sales={sales} />
    </>
  );
};

export default DashboardSales;
