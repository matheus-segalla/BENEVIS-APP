
import React from "react";
import StatCard from "./StatCard";
import RecentOrders from "./RecentOrders";
import OrderPeriodReport from "./OrderPeriodReport";
import { formatCurrency } from "@/lib/format";

interface DashboardOrdersProps {
  orders: any[];
  totalOrders: {
    count: number;
    value: number;
  };
  reportData: {
    orders: {
      count: number;
      value: number;
    };
    period: string;
  };
  reportPeriod: 'daily' | 'weekly' | 'monthly';
  setReportPeriod: (period: 'daily' | 'weekly' | 'monthly') => void;
}

const DashboardOrders: React.FC<DashboardOrdersProps> = ({
  orders,
  totalOrders,
  reportData,
  reportPeriod,
  setReportPeriod
}) => {
  return (
    <>
      <div className="grid md:grid-cols-3 gap-4">
        <StatCard 
          title="Total de Pedidos"
          value={orders.length}
        />
        <StatCard 
          title="Valor Total de Pedidos"
          value={formatCurrency(totalOrders.value)}
        />
        <StatCard 
          title="Valor Médio por Pedido"
          value={orders.length ? formatCurrency(totalOrders.value / orders.length) : formatCurrency(0)}
        />
      </div>

      <OrderPeriodReport 
        reportData={reportData} 
        totalOrdersValue={totalOrders.value}
        reportPeriod={reportPeriod}
        setReportPeriod={setReportPeriod}
      />

      <RecentOrders orders={orders} />
    </>
  );
};

export default DashboardOrders;
