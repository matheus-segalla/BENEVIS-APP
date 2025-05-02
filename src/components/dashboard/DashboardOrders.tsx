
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
  showValues: boolean;
}

const DashboardOrders: React.FC<DashboardOrdersProps> = ({
  orders,
  totalOrders,
  reportData,
  reportPeriod,
  setReportPeriod,
  showValues
}) => {
  return (
    <>
      <div className="grid md:grid-cols-3 gap-4">
        <StatCard 
          title="Total de Pedidos"
          value={orders.length}
          blurred={false}
        />
        <StatCard 
          title="Valor Total de Pedidos"
          value={formatCurrency(totalOrders.value)}
          blurred={!showValues}
        />
        <StatCard 
          title="Valor Médio por Pedido"
          value={orders.length ? formatCurrency(totalOrders.value / orders.length) : formatCurrency(0)}
          blurred={!showValues}
        />
      </div>

      <OrderPeriodReport 
        reportData={reportData} 
        totalOrdersValue={totalOrders.value}
        reportPeriod={reportPeriod}
        setReportPeriod={setReportPeriod}
        showValues={showValues}
      />

      <RecentOrders orders={orders} showValues={showValues} />
    </>
  );
};

export default DashboardOrders;
